import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/features/forum/lib/forum-content";

/**
 * A member's initials. Hidden from screen readers, because the name is always next to it.
 *
 * @packageDocumentation
 */

type MemberAvatarProps = {
  name: string;
  size?: "sm" | "default" | "lg";
};

export function MemberAvatar({ name, size }: MemberAvatarProps) {
  return (
    <Avatar size={size} aria-hidden="true">
      <AvatarFallback className="text-xs font-medium text-foreground">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
