export type SearchMode = "normal" | "ai";
export const cleanQuery = (text: string) => text.trim().replace(/\s+/gu, " ");
export const isValidQuery = (query: string) => {
  const count = Array.from(cleanQuery(query)).length;
  return count >= 2 && count <= 300;
};

export function catalogRequest(params: URLSearchParams, language: string) {
  const query = cleanQuery(params.get("q") || "");
  const mode: SearchMode = params.get("mode") === "ai" ? "ai" : "normal";
  const request = new URLSearchParams();
  for (const key of [
    "category",
    "flavors",
    "tags",
    "sizes",
    "minPrice",
    "maxPrice",
    "sort",
  ]) {
    for (const value of params.getAll(key))
      if (value) request.append(key, value);
  }
  let path = request.size ? "/products/filter" : "/products";
  request.set("lang", language);
  if (query) {
    request.set("q", query);
    request.set("limit", mode === "ai" ? "50" : "12");
    path = mode === "ai" ? "/ai-search/" : "/hybrid-search/";
  }
  return { query, mode, url: path + "?" + request.toString() };
}

export function changeParam(
  params: URLSearchParams,
  key: string,
  value: string,
  multi = false,
) {
  const next = new URLSearchParams(params);
  next.delete("page");
  if (multi) {
    const values = new Set(next.getAll(key));
    if (values.has(value)) values.delete(value);
    else values.add(value);
    next.delete(key);
    values.forEach((item) => next.append(key, item));
  } else if (value) next.set(key, value);
  else next.delete(key);
  return next;
}
