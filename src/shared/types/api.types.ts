export interface KitsuResource<TAttributes> {
  id: string;
  type: string;
  attributes: TAttributes;
}

export interface KitsuListResponse<TAttributes> {
  data: KitsuResource<TAttributes>[];
  meta?: { count: number };
  links?: { next?: string; prev?: string };
}