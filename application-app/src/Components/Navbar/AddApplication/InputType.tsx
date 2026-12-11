type InputTypeProps = {
  title: string;
  placeholder: string;
  type: "text" | "date" | "select";
  value: string;
  onChange: (value: string) => void;
};

const fieldClass =
  "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-ink placeholder:text-ink-soft/70 transition-colors focus:border-iris-500 focus:outline-none focus:ring-4 focus:ring-iris-100";

// returns the rendering of the input element, can either be text | select | date input based on their types
export function InputType({
  title,
  placeholder,
  type,
  value,
  onChange,
}: InputTypeProps) {
  if (type === "select") {
    return (
      <select
        id={title}
        required={true}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClass}
      >
        <option value="">Select a status</option>
        <option value="Saved">Saved</option>
        <option value="Applied">Applied</option>
        <option value="Interview">Interview</option>
        <option value="Offered">Offered</option>
        <option value="Rejected">Rejected</option>
      </select>
    );
  }
  return (
    <input
      id={title}
      className={fieldClass}
      type={type}
      placeholder={placeholder}
      required={true}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
