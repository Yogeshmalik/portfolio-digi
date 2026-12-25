export function validate(values) {
  const errors = {};
  const read = (field) => String(values.get(field) ?? "").trim();
  if (!read("name")) errors.name = "missingName";
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(read("email")))
    errors.email = "invalidEmail";
  const phone = read("phone");
  if (
    phone &&
    (!/^\+?[\d(). -]+$/.test(phone) ||
      !/^\d{7,15}$/.test(phone.replace(/\D/g, "")))
  )
    errors.phone = "invalidPhone";
  if (!read("message")) errors.message = "missingMessage";
  return errors;
}
