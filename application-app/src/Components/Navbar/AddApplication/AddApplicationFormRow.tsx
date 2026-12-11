import { InputType } from "./InputType";

type FormProps = {
  title: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

export function AddApplicationFormRow({
  title,
  placeholder,
  value,
  onChange,
}: FormProps) {
  let type: "text" | "date" | "select";

  if (title === "Date") {
    type = "date";
  } else if (title === "Status") {
    type = "select";
  } else {
    type = "text";
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium" htmlFor={title}>
        {title}
        <span aria-hidden="true" className="ml-0.5 text-danger">
          *
        </span>
      </label>
      <InputType
        title={title}
        placeholder={placeholder}
        type={type}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}
