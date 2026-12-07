import type {
  ApiErrorDetail,
  Comment,
  CommentCreateInput,
  Ticket,
  TicketCreateInput,
  TicketPatchInput,
  TicketPriority,
  TicketStatus,
  User,
} from "../types/tickets";

export const API_BASE_URL = "http://127.0.0.1:8000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function readErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: ApiErrorDetail };
    const detail = data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => (typeof item === "string" ? item : item?.msg))
        .filter((item): item is string => Boolean(item));

      if (messages.length > 0) {
        return messages.join(", ");
      }
    }
  } catch {
    // The API did not return JSON; use the fallback message instead.
  }

  return fallback;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);

  if (!response.ok) {
    throw new ApiError(
      await readErrorMessage(
        response,
        `Request failed with status ${response.status}.`,
      ),
      response.status,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

type TicketQuery = {
  skip?: number;
  limit?: number;
  status?: TicketStatus;
  priority?: TicketPriority;
};

export function getTickets({
  skip = 0,
  limit = 20,
  status,
  priority,
}: TicketQuery = {}): Promise<Ticket[]> {
  const params = new URLSearchParams({
    skip: String(skip),
    limit: String(limit),
  });

  if (status) {
    params.set("status", status);
  }

  if (priority) {
    params.set("priority", priority);
  }

  return request<Ticket[]>(`/tickets?${params.toString()}`);
}

export function getTicket(ticketId: number): Promise<Ticket> {
  return request<Ticket>(`/tickets/${ticketId}`);
}

export function createTicket(input: TicketCreateInput): Promise<Ticket> {
  return request<Ticket>("/tickets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function updateTicket(
  ticketId: number,
  input: TicketPatchInput,
): Promise<Ticket> {
  return request<Ticket>(`/tickets/${ticketId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function getComments(ticketId: number): Promise<Comment[]> {
  return request<Comment[]>(`/tickets/${ticketId}/comments`);
}

export function createComment(
  ticketId: number,
  input: CommentCreateInput,
): Promise<Comment> {
  return request<Comment>(`/tickets/${ticketId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
}

export function getUsers(): Promise<User[]> {
  return request<User[]>("/users?skip=0&limit=100");
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Unable to connect to the API.";
}
