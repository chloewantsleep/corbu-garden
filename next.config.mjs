// The reading packs live in content/ and are read at request time; the tracing include brings them along when deployed.
export default {
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1", "localhost", "*.local"],
  outputFileTracingIncludes: { "/*": ["./content/**/*"] },
};
