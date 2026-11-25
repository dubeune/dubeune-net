import { DubFrame } from "@/components/dub/DubFrame";

export const dynamic = "force-dynamic";

export default function DubLayout({ children }: { children: React.ReactNode }) {
  return <DubFrame>{children}</DubFrame>;
}
