import { defineConfig } from "wxt";
import tailwindcss from "@tailwindcss/vite";

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: 'src',
  modules: ["@wxt-dev/module-react"],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    name: "projector-helper",
    permissions: [
      "tabs",
      "storage",
      "cookies",
      "activeTab",
      "scripting",
      "sidePanel",
    ],
    content_scripts: [
      {
        matches: ["<all_urls>"],
        js: ["content-scripts/content.js"],
        run_at: "document_start",
      },
    ],
    web_accessible_resources: [
      {
        resources: ['injectable-popup-icon.js'],
        matches: ['<all_urls>']
      },
      {
        resources: ['injectable-credential-collector.js'],
        matches: ['https://app4.projectorpsa.com/*']
      },
    ],
    host_permissions: [
      "<all_urls>", // Adjust to your target domains
    ],
    side_panel: {
      default_path: "sidepanel.html",
    },
    action: {
      default_title: "Open Sidebar",
    },
  },
});
