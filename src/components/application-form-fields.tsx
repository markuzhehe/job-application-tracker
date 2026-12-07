type Option = { id: string; name: string; companyId?: string };

type ApplicationFormFieldsProps = {
  companies: Option[];
  contacts: Option[];
  defaults?: {
    companyId?: string;
    contactId?: string | null;
    roleTitle?: string;
    source?: string | null;
    notes?: string | null;
  };
};

export function ApplicationFormFields({
  companies,
  contacts,
  defaults,
}: ApplicationFormFieldsProps) {
  return (
    <>
      <label className="field">
        <span>Company</span>
        <select
          name="companyId"
          required
          defaultValue={defaults?.companyId ?? ""}
        >
          <option value="" disabled>
            Select company
          </option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Contact (optional)</span>
        <select name="contactId" defaultValue={defaults?.contactId ?? ""}>
          <option value="">None</option>
          {contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Role title</span>
        <input
          name="roleTitle"
          required
          maxLength={200}
          defaultValue={defaults?.roleTitle ?? ""}
        />
      </label>

      <label className="field">
        <span>Source</span>
        <input
          name="source"
          maxLength={200}
          placeholder="LinkedIn, referral…"
          defaultValue={defaults?.source ?? ""}
        />
      </label>

      <label className="field">
        <span>Notes</span>
        <textarea
          name="notes"
          maxLength={5000}
          defaultValue={defaults?.notes ?? ""}
        />
      </label>
    </>
  );
}
