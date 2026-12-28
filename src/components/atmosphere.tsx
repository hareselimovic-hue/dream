/** Light without a subject, for scenes we have no honest picture of. */
export function Atmosphere() {
  return (
    <div
      data-atmosphere
      className="absolute inset-0 bg-night bg-[radial-gradient(120%_60%_at_50%_100%,#f4a85766,transparent_70%),radial-gradient(90%_50%_at_20%_20%,#2b4a57,transparent_70%)]"
    />
  );
}
