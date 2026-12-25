import { useState } from "react";

function TechStack({ repo }) {
  const [technologies, setTechnologies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checked, setChecked] = useState(false);

  // Map package names to technology names
  const techMap = {
    react: "React.js",
    next: "Next.js",
    vue: "Vue.js",
    nuxt: "Nuxt.js",
    "@angular/core": "Angular",
    express: "Express.js",
    fastify: "Fastify",
    "@nestjs/core": "NestJS",
    tailwindcss: "Tailwind CSS",
    bootstrap: "Bootstrap",
    typescript: "TypeScript",
    vite: "Vite",
    redux: "Redux",
    "@reduxjs/toolkit": "Redux Toolkit",
    axios: "Axios",
    "socket.io": "Socket.IO",
    "socket.io-client": "Socket.IO",
    jsonwebtoken: "JWT",
    bcrypt: "Bcrypt",
    mongoose: "Mongoose",
    mongodb: "MongoDB Driver",
    pg: "PostgreSQL Driver",
    mysql2: "MySQL Driver",
    prisma: "Prisma",
    "@prisma/client": "Prisma",
    sequelize: "Sequelize",
    redis: "Redis Client",
    firebase: "Firebase",
    "@supabase/supabase-js": "Supabase",
    "framer-motion": "Framer Motion",
    "react-router-dom": "React Router",
    "react-native": "React Native",
    jest: "Jest",
    vitest: "Vitest",
    dotenv: "Dotenv",
    cors: "CORS",
    nodemailer: "Nodemailer",
    multer: "Multer"
  };

  async function detectTechnologies() {
    setLoading(true);
    setError("");
    setTechnologies([]);
    setChecked(false);

    try {
      const response = await fetch(
        `https://api.github.com/repos/${repo.full_name}/contents/package.json`,
        {
          headers: {
            Accept: "application/vnd.github.raw+json"
          }
        }
      );

      if (response.status === 404) {
        throw new Error("No package.json found in the root folder");
      }

      if (response.status === 403 || response.status === 429) {
        throw new Error("GitHub access restricted or API limit reached");
      }

      if (!response.ok) {
        throw new Error("Unable to fetch package.json");
      }

      const packageData = await response.json();

      // Combine dependencies and devDependencies
      const dependencies = {
        ...packageData.dependencies,
        ...packageData.devDependencies
      };

      // Extract package names
      const packages = Object.keys(dependencies);

      // Identify known technologies
      const detectedTech = packages
        .filter(pkg => Object.hasOwn(techMap, pkg))
        .map(pkg => techMap[pkg]);

      // Remove duplicate technology names
      const uniqueTech = [...new Set(detectedTech)];

      setTechnologies(uniqueTech);
      setChecked(true);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={detectTechnologies}
        disabled={loading || checked}
      >
        {loading
          ? "Detecting..."
          : checked
          ? "Analysis Complete"
          : "Detect Technologies"}
      </button>

      {error && <p>{error}</p>}

      {technologies.length > 0 && (
        <div>
          <h4>Detected Technologies</h4>

          <ul>
            {technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </div>
      )}

      {checked && technologies.length === 0 && (
        <p>No recognised technologies found.</p>
      )}
    </div>
  );
}

export default TechStack;