import { graphqlRequest } from '../../../lib/graphqlClient';
import type {
  CreateMessInput,
  DietType,
  MessEnquiry,
  MessEnquiryType,
  MessListing,
} from '../types';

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
}): Promise<MessListing[]> {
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
  const data = await graphqlRequest<{ createMessListing: MessListing }, { input: CreateMessInput }>(
    `mutation CreateMessListing($input: CreateMessInput!) {
      createMessListing(input: $input) { ${MESS_FIELDS} }
    }`,
    { input }
  );
  return data.createMessListing;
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
