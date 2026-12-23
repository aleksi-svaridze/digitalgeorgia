import { GlobeIcon, Link2Icon, ServerIcon, SmartphoneIcon, WrenchIcon, type LucideIcon } from "lucide-react";
import type { AssetType } from "@/lib/constants";

export const assetIcons: Record<AssetType, LucideIcon> = {
  website: GlobeIcon,
  mobile_app: SmartphoneIcon,
  domain: Link2Icon,
  hosting: ServerIcon,
  service: WrenchIcon,
};
