// Fails a production build early if the public URLs were not injected.
// NEXT_PUBLIC_* values are compiled into the client bundle at build time, so
// setting them only at runtime (after `next build`) will not work.
const required = ["NEXT_PUBLIC_API_BASE_URL", "NEXT_PUBLIC_SITE_URL"];

for (const name of required) {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing ${name}. Set it in the hosting platform before running the build.`);
    process.exit(1);
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    console.error(`${name} is not a valid URL: ${value}`);
    process.exit(1);
  }

  if (url.protocol !== "https:") {
    console.error(`${name} must use HTTPS in production: ${value}`);
    process.exit(1);
  }
}

const api = process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, "");
if (!api.endsWith("/api/v1")) {
  console.error("NEXT_PUBLIC_API_BASE_URL must end with /api/v1");
  process.exit(1);
}

console.log("Production frontend environment OK (HTTPS API URL and site URL set).");
