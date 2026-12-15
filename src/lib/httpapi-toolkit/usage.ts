import { makeHttpApiToolkit } from "@/lib/httpapi-toolkit";

// Provide an HttpApiAdapter layer configured with the allowed operations.
export const httpTools = makeHttpApiToolkit();
