import { useState } from "react";
import type { FormEvent } from "react";
import { getErrorMessage } from "../services/api";
import {
  TICKET_PRIORITIES,
  type TicketCreateInput,
  type TicketPriority,
} from "../types/tickets";

type TicketFormValues = {
  title: string;
  description: string;
  priority: TicketPriority;
  userId: string;
};

type FieldErrors = Partial<
  Record<"title" | "description" | "priority" | "userId", string>
>;

const INITIAL_VALUES: TicketFormValues = {
  title: "",
  description: "",
  priority: "Medium",
  userId: "1",
};

function validateTicket(values: TicketFormValues): FieldErrors {
  const errors: FieldErrors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const userId = Number(values.userId);

  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length > 120) {
    errors.title = "Title must be 120 characters or fewer.";
  }

  if (!description) {
    errors.description = "Description is required.";
  } else if (description.length > 5000) {
    errors.description = "Description must be 5000 characters or fewer.";
  }

  if (!TICKET_PRIORITIES.includes(values.priority)) {
    errors.priority = "Choose Low, Medium, or High.";
  }

  if (!values.userId.trim() || !Number.isInteger(userId) || userId < 1) {
    errors.userId = "Enter a whole-number user ID of 1 or greater.";
  }

  return errors;
}

type TicketFormProps = {
  onCreate: (input: TicketCreateInput) => Promise<void>;
};

function TicketForm({ onCreate }: TicketFormProps) {
  const [values, setValues] = useState<TicketFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField<Key extends keyof TicketFormValues>(
    field: Key,
    value: TicketFormValues[Key],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors = validateTicket(values);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setFormError("");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      await onCreate({
        title: values.title.trim(),
        description: values.description.trim(),
        status: "Open",
        priority: values.priority,
        user_id: Number(values.userId),
      });
      setValues(INITIAL_VALUES);
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="ticket-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="field field--full">
          <label htmlFor="ticket-title">Title</label>
          <input
            id="ticket-title"
            name="title"
            type="text"
            value={values.title}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="e.g. Cannot reset password"
            autoComplete="off"
            maxLength={120}
            required
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={
              fieldErrors.title ? "ticket-title-error" : undefined
            }
          />
          {fieldErrors.title && (
            <p className="field__error" id="ticket-title-error">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="field field--full">
          <label htmlFor="ticket-description">Description</label>
          <textarea
            id="ticket-description"
            name="description"
            rows={3}
            value={values.description}
            onChange={(event) => updateField("description", event.target.value)}
            placeholder="Describe what happened and what you expected."
            maxLength={5000}
            required
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? "ticket-description-error" : undefined
            }
          />
          {fieldErrors.description && (
            <p className="field__error" id="ticket-description-error">
              {fieldErrors.description}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="ticket-priority">Priority</label>
          <select
            id="ticket-priority"
            name="priority"
            value={values.priority}
            onChange={(event) =>
              updateField("priority", event.target.value as TicketPriority)
            }
            aria-invalid={Boolean(fieldErrors.priority)}
            aria-describedby={
              fieldErrors.priority ? "ticket-priority-error" : undefined
            }
          >
            {TICKET_PRIORITIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {fieldErrors.priority && (
            <p className="field__error" id="ticket-priority-error">
              {fieldErrors.priority}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="ticket-user">User ID</label>
          <input
            id="ticket-user"
            name="user_id"
            type="number"
            min="1"
            step="1"
            value={values.userId}
            onChange={(event) => updateField("userId", event.target.value)}
            aria-invalid={Boolean(fieldErrors.userId)}
            aria-describedby={
              fieldErrors.userId
                ? "ticket-user-hint ticket-user-error"
                : "ticket-user-hint"
            }
            required
          />
          <p className="field__hint" id="ticket-user-hint">
            The FastAPI user this ticket belongs to.
          </p>
          {fieldErrors.userId && (
            <p className="field__error" id="ticket-user-error">
              {fieldErrors.userId}
            </p>
          )}
        </div>
      </div>

      {formError && (
        <p className="alert alert--error" role="alert">
          {formError}
        </p>
      )}

      <div className="form-actions">
        <button
          className="button button--primary"
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Creating ticket..." : "Create ticket"}
        </button>
      </div>
    </form>
  );
}

export default TicketForm;
