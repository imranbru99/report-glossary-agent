import { PERMISSIONS } from "@/lib/permissions";

export function PermissionFields({ selected }: { selected: Set<string> }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-semibold">Permissions</legend>
      {PERMISSIONS.map((permission) => (
        <label key={permission.key} className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="permissions"
            value={permission.key}
            defaultChecked={selected.has(permission.key)}
            className="mt-1"
          />
          <span>
            <span className="font-semibold">{permission.key}</span>
            <span className="mt-0.5 block text-muted">{permission.description}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
