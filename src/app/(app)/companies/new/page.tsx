import Link from "next/link";
import { createCompanyAction } from "@/app/actions/companies";
import { CreateForm } from "@/components/create-form";

export default function NewCompanyPage() {
  return (
    <>
      <div className="page-header">
        <div>
          <h1>New company</h1>
          <p>Companies are scoped to your user account.</p>
        </div>
        <Link className="btn btn-secondary" href="/companies">
          Back
        </Link>
      </div>

      <section className="panel">
        <CreateForm action={createCompanyAction} submitLabel="Create company">
          <label className="field">
            <span>Name</span>
            <input name="name" required maxLength={200} />
          </label>
          <label className="field">
            <span>Website</span>
            <input
              name="website"
              type="url"
              placeholder="https://example.com"
            />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea name="notes" maxLength={5000} />
          </label>
        </CreateForm>
      </section>
    </>
  );
}
