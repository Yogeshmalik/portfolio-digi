import React from "react";
export default function Field({
  name,
  label,
  error,
  required = true,
  multiline = false,
  ...props
}) {
  const Control = multiline ? "textarea" : "input";
  const id = "contact-" + name;
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required && <b aria-hidden="true"> *</b>}
      </label>
      <Control
        {...props}
        id={id}
        name={name}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-error" : undefined}
      />
      {error && (
        <div className="fieldError" id={id + "-error"}>
          {error}
        </div>
      )}
    </div>
  );
}
