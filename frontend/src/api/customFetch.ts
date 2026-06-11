// Custom mutator used by Orval-generated React Query hooks (see orval.config.ts).
//
// Every generated request flows through here, so this is the single place that:
//   - prefixes the API base URL (VITE_API_URL);
//   - injects the JWT from localStorage as `Authorization: Bearer <token>`;
//   - serialises query params + JSON body;
//   - applies consistent error handling (throws `ApiError` with `.status`).
import { ApiError } from "@/lib/apiClient";

const API_BASE_URL = import.meta.env["VITE_API_URL"] ?? "http://localhost:3000";

export interface RequestConfig {
	url: string;
	method: string;
	params?: Record<string, unknown>;
	data?: unknown;
	headers?: Record<string, string>;
	signal?: AbortSignal;
	responseType?: string;
}

function buildQueryString(params?: Record<string, unknown>): string {
	if (!params) return "";
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		if (value === undefined || value === null) continue;
		search.append(key, String(value));
	}
	const query = search.toString();
	return query ? `?${query}` : "";
}

export const customFetch = async <T>(
	config: RequestConfig,
	options?: Partial<RequestConfig>,
): Promise<T> => {
	const merged = { ...config, ...options };
	const token = localStorage.getItem("auth_token");

	const response = await fetch(
		`${API_BASE_URL}${merged.url}${buildQueryString(merged.params)}`,
		{
			method: merged.method.toUpperCase(),
			signal: merged.signal,
			headers: {
				"Content-Type": "application/json",
				...(token ? { Authorization: `Bearer ${token}` } : {}),
				...merged.headers,
			},
			...(merged.data === undefined
				? {}
				: { body: JSON.stringify(merged.data) }),
		},
	);

	if (!response.ok) {
		const error = (await response
			.json()
			.catch(() => ({ message: "Request failed" }))) as { message?: string };
		throw new ApiError(response.status, error.message ?? "Request failed");
	}

	// 204 / empty bodies → undefined
	const text = await response.text();
	return (text ? JSON.parse(text) : undefined) as T;
};

export default customFetch;
