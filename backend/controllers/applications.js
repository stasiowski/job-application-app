// Routes for job applications. Users must be logged in and can only use their own.
const applicationRouter = require("express").Router();
const Application = require("../models/application");
const { requireUser } = require("../utils/middleware");

applicationRouter.use(requireUser);

// Only take the fields users are allowed to set.
function pickFields(body = {}) {
  const { title, company, date, status, location } = body;
  return { title, company, date, status, location };
}

// Finds an application that belongs to the logged-in user, or sends 404.
async function findOwned(request, response) {
  const application = await Application.findById(request.params.id);
  if (!application || !application.user.equals(request.user._id)) {
    response.status(404).json({ error: "application not found" });
    return null;
  }
  return application;
}

// Get the user's applications
applicationRouter.get("/", async (request, response) => {
  const apps = await Application.find({ user: request.user._id });
  response.json(apps);
});

// Create an application
applicationRouter.post("/", async (request, response) => {
  const newApp = new Application({
    ...pickFields(request.body),
    user: request.user._id,
  });

  const savedApplication = await newApp.save();
  request.user.applications = request.user.applications.concat(savedApplication._id);
  await request.user.save();
  return response.status(201).json(savedApplication);
});

// Update an application
applicationRouter.put("/:id", async (request, response) => {
  const application = await findOwned(request, response);
  if (!application) return;

  const updates = pickFields(request.body);
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) application[key] = value;
  }
  const saved = await application.save();
  return response.status(200).json(saved);
});

// Delete an application
applicationRouter.delete("/:id", async (request, response) => {
  const application = await findOwned(request, response);
  if (!application) return;

  await application.deleteOne();
  request.user.applications = request.user.applications.filter(
    (id) => !id.equals(application._id),
  );
  await request.user.save();
  return response.status(204).end();
});

module.exports = applicationRouter;
