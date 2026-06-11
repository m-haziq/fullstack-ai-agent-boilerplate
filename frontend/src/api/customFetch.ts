// Custom mutator used by Orval-generated React Query hooks (see orval.config.ts).
//
// Every generated request flows through here, so this is the single place that:
//   - prefixes the API base URL (VITE_API_URL);
//   - injects the JWT from localStorage as `Authorization: Bearer <token>`;
//   - serialises JSON bodies, but passes FormData through untouched (so file
//     uploads keep the browser-set multipart boundary);
//   - serialises query params, appending array values one entry at a time;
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
		// Append each array entry separately: ?tag=a&tag=b
		if (Array.isArray(value)) {
			for (const item of value) {
				if (item === undefined || item === null) continue;
				search.append(key, String(item));
			}
			continue;
		}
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

	// FormData (file uploads) must NOT get a JSON Content-Type — the browser sets
	// the multipart boundary itself — and must be passed through unserialised.
	const isFormData = merged.data instanceof FormData;

	const headers: Record<string, string> = {
		...(isFormData ? {} : { "Content-Type": "application/json" }),
		...(token ? { Authorization: `Bearer ${token}` } : {}),
		...merged.headers,
	};

	const body = isFormData
		? (merged.data as FormData)
		: merged.data !== undefined
			? JSON.stringify(merged.data)
			: undefined;

	const response = await fetch(
		`${API_BASE_URL}${merged.url}${buildQueryString(merged.params)}`,
		{
			method: merged.method.toUpperCase(),
			signal: merged.signal,
			headers,
			...(body === undefined ? {} : { body }),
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
