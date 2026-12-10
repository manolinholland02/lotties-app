// Jest runs this once in its main process, before it starts any test file, so every test file
// inherits the time zone. A test file can't set it itself, because Jest gives each file its own copy
// of process.env. Every test runs in Dutch time, where the clocks change twice a year, unless the TZ
// environment variable is already set, for example TZ=UTC npm test (Decision 21).
module.exports = async () => {
  // ||= also replaces an empty TZ, which Node would treat as UTC.
  process.env.TZ ||= 'Europe/Amsterdam';
};
