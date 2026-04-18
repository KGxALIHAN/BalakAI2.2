import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) {
            return undefined;
          }

          if (
            id.includes("leaflet") ||
            id.includes("react-leaflet") ||
            id.includes("react-leaflet-cluster") ||
            id.includes("leaflet.markercluster")
          ) {
            return "maps";
          }

          if (id.includes("recharts")) {
            return "charts";
          }

          if (
            id.includes("react-router") ||
            id.includes("react-dom") ||
            id.includes("node_modules/react/") ||
            id.includes("node_modules\\react\\") ||
            id.includes("scheduler")
          ) {
            return "framework";
          }

          if (
            id.includes("antd") ||
            id.includes("@ant-design") ||
            id.includes("@rc-component") ||
            id.includes("rc-") ||
            id.includes("dayjs")
          ) {
            return "ui";
          }

          return "vendor";
        },
      },
    },
  },
});
