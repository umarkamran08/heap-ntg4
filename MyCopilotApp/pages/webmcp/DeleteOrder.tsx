// Verbatim from the WebMCP page ("Keep one tool private", DeleteOrder.tsx), added 2026-12-07 (doc drift).
// HARNESS: not imported by App.tsx. It imports the web package `@copilotkit/react-core/v2` and calls `deleteOrder`,
// which the page never defines; the page itself says WebMCP registration is a no-op on React Native.
import { useFrontendTool } from "@copilotkit/react-core/v2";
import { z } from "zod";

export function DeleteOrder() {
  useFrontendTool({
    name: "deleteOrder",
    description: "Delete one of the signed-in user's orders",
    parameters: z.object({ orderId: z.string() }),
    handler: async ({ orderId }) => {
      await deleteOrder(orderId);
      return "Deleted";
    },
    webmcp: false,
  });

  return null;
}
