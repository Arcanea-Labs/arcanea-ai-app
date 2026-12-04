import { fieldGuide } from "../field-guide";
export const dynamic = "force-static";
export function GET() {
  return Response.json(fieldGuide);
}
