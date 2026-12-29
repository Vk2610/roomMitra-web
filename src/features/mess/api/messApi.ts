import { MAP_MESSES_VIEWPORT_QUERY } from '../../../graphql/geoQueries';
import { ApiError, graphqlRequest } from '../../../lib/graphqlClient';
import type { MapMessPin, MapViewportBounds } from '../../../types/geo';
import type {
  CreateMessInput,
  DietType,
  MessEnquiry,
  MessEnquiryType,
  MessListing,
} from '../types';

function isSchemaArgError(err: unknown): boolean {
  if (!(err instanceof ApiError)) return false;
  return /Unknown argument|not defined|Variable .* type|Unknown field|Field .* is undefined/i.test(
    err.message || ''
  );
}

const MESS_FIELDS = `
  id name city locality postedByRole dietType timings
  dailyRate monthlyTiffinRate mealPlans menuHighlight subscriptionDetails
  contactPhone avgRating reviewCount
  photos { id imageUrl label uploadedBy displayOrder }
  createdAt
`;

export async function searchMesses(params: {
  city?: string | null;
  query?: string | null;
  dietType?: DietType;
  searchLat?: number | null;
  searchLng?: number | null;
  radiusKm?: number | null;
}): Promise<MessListing[]> {
  const hasCoords =
    typeof params.searchLat === 'number' &&
    Number.isFinite(params.searchLat) &&
    typeof params.searchLng === 'number' &&
    Number.isFinite(params.searchLng);

  if (hasCoords) {
    try {
      const data = await graphqlRequest<
        { searchMesses: MessListing[] },
        {
          city?: string | null;
          query?: string | null;
          dietType?: DietType;
          searchLat?: number | null;
          searchLng?: number | null;
          radiusKm?: number | null;
        }
      >(
        `query SearchMessesCoords(
          $city: String
          $query: String
          $dietType: DietType
          $searchLat: Float
          $searchLng: Float
          $radiusKm: Float
        ) {
          searchMesses(
            city: $city
            query: $query
            dietType: $dietType
            searchLat: $searchLat
            searchLng: $searchLng
            radiusKm: $radiusKm
          ) { ${MESS_FIELDS} }
        }`,
        {
          city: params.city ?? null,
          query: params.query ?? null,
          dietType: params.dietType ?? 'ALL',
          searchLat: params.searchLat ?? null,
          searchLng: params.searchLng ?? null,
          radiusKm: params.radiusKm ?? 20,
        }
      );
      return data.searchMesses;
    } catch (err) {
      if (!isSchemaArgError(err)) throw err;
    }
  }

  const data = await graphqlRequest<
    { searchMesses: MessListing[] },
    { city?: string | null; query?: string | null; dietType?: DietType }
  >(
    `query SearchMesses($city: String, $query: String, $dietType: DietType) {
      searchMesses(city: $city, query: $query, dietType: $dietType) { ${MESS_FIELDS} }
    }`,
    {
      city: params.city ?? null,
      query: params.query ?? null,
      dietType: params.dietType ?? 'ALL',
    }
  );
  return data.searchMesses;
}

export async function fetchMapMesses(bounds: MapViewportBounds): Promise<MapMessPin[]> {
  try {
    const data = await graphqlRequest<{ mapMesses: MapMessPin[] }, MapViewportBounds>(
      MAP_MESSES_VIEWPORT_QUERY,
      bounds
    );
    return Array.isArray(data.mapMesses) ? data.mapMesses : [];
  } catch (err) {
    if (isSchemaArgError(err)) return [];
    throw err;
  }
}

export async function fetchMessDetail(id: string): Promise<MessListing> {
  const data = await graphqlRequest<{ messDetail: MessListing }, { id: string }>(
    `query MessDetail($id: ID!) { messDetail(id: $id) { ${MESS_FIELDS} } }`,
    { id }
  );
  return data.messDetail;
}

export async function fetchMyMessListings(): Promise<MessListing[]> {
  const data = await graphqlRequest<{ myMessListings: MessListing[] }>(
    `query MyMessListings { myMessListings { ${MESS_FIELDS} } }`
  );
  return data.myMessListings;
}

export async function createMessListing(input: CreateMessInput): Promise<MessListing> {
  try {
    const data = await graphqlRequest<{ createMessListing: MessListing }, { input: CreateMessInput }>(
      `mutation CreateMessListing($input: CreateMessInput!) {
        createMessListing(input: $input) { ${MESS_FIELDS} }
      }`,
      { input }
    );
    return data.createMessListing;
  } catch (err) {
    if (isSchemaArgError(err) && (input.approxLat != null || input.approxLng != null)) {
      const { approxLat: _lat, approxLng: _lng, ...legacyInput } = input;
      const retry = await graphqlRequest<
        { createMessListing: MessListing },
        { input: CreateMessInput }
      >(
        `mutation CreateMessListing($input: CreateMessInput!) {
          createMessListing(input: $input) { ${MESS_FIELDS} }
        }`,
        { input: legacyInput }
      );
      return retry.createMessListing;
    }
    throw err;
  }
}

export async function updateMessListing(params: {
  id: string;
  timings?: string;
  dailyRate?: number;
  monthlyTiffinRate?: number;
  menuHighlight?: string;
}): Promise<MessListing> {
  const data = await graphqlRequest<
    { updateMessListing: MessListing },
    {
      id: string;
      timings?: string;
      dailyRate?: number;
      monthlyTiffinRate?: number;
      menuHighlight?: string;
    }
  >(
    `mutation UpdateMessListing($id: ID!, $timings: String, $dailyRate: Int, $monthlyTiffinRate: Int, $menuHighlight: String) {
      updateMessListing(id: $id, timings: $timings, dailyRate: $dailyRate, monthlyTiffinRate: $monthlyTiffinRate, menuHighlight: $menuHighlight) {
        ${MESS_FIELDS}
      }
    }`,
    params
  );
  return data.updateMessListing;
}

export async function deleteMessListing(id: string): Promise<boolean> {
  const data = await graphqlRequest<{ deleteMessListing: boolean }, { id: string }>(
    `mutation DeleteMessListing($id: ID!) { deleteMessListing(id: $id) }`,
    { id }
  );
  return data.deleteMessListing;
}

export async function enquireMess(params: {
  messId: string;
  enquiryType: MessEnquiryType;
  message?: string | null;
  idempotencyKey: string;
}): Promise<MessEnquiry> {
  const data = await graphqlRequest<
    { enquireMess: MessEnquiry },
    {
      messId: string;
      enquiryType: MessEnquiryType;
      message?: string | null;
      idempotencyKey: string;
    }
  >(
    `mutation EnquireMess($messId: ID!, $enquiryType: MessEnquiryType!, $message: String, $idempotencyKey: String!) {
      enquireMess(messId: $messId, enquiryType: $enquiryType, message: $message, idempotencyKey: $idempotencyKey) {
        id messId enquiryType message createdAt
      }
    }`,
    params
  );
  return data.enquireMess;
}
