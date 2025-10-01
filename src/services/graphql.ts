const GRAPHQL_URL = "https://maps-gray.vercel.app/api/graphql";
// const GRAPHQL_URL = "http://localhost:3000/api/graphql";


export interface GraphQLResponse<T = any> {
  code: number;
  success: boolean;
  message: string;
  data?: T;
}

export interface CompanyAddress {
  address: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  landmark?: string;
}

export interface CompanyContact {
  name: string;
  email: string;
  phone: string;
}

export interface Company {
  id: string;
  name: string;
  legalName: string;
  size: string;
  website?: string;
  logoUrl?: string;
  status: string;
  gstNumber?: string;
  registrationNo: string;
  address: CompanyAddress;
  email: string;
  phone: string;
  employees: number;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  contacts?: CompanyContact[];
}

export interface LoginResponse {
  token: string;
  company: Company;
}

export interface CompanyInput {
  name: string;
  legalName: string;
  size: string;
  website?: string;
  logoUrl?: string;
  status: string;
  gstNumber?: string;
  registrationNo: string;
  address: CompanyAddress;
  employees: number;
  contacts?: CompanyContact[];
}

export async function graphqlRequest<T = any>(
  query: string,
  variables?: Record<string, any>,
  token?: string
): Promise<GraphQLResponse<T>> {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        query,
        variables,
      }),
    });

    const result = await response.json();

    if (result.errors) {
      throw new Error(result.errors[0]?.message || "GraphQL Error");
    }

    // Extract the mutation/query result
    const operationName = Object.keys(result.data)[0];
    return result.data[operationName];
  } catch (error) {
    console.error("GraphQL request error:", error);
    throw error;
  }
}

export async function loginCompany(
  type: "EMAIL" | "PHONE",
  password: string,
  emailOrPhone: string
): Promise<GraphQLResponse<LoginResponse>> {
  const query = `
    mutation LoginCompany($type: VerificationType!, $password: String!, $email: String, $phone: String) {
      loginCompany(type: $type, password: $password, email: $email, phone: $phone) {
        code
        success
        message
        data {
          token
          company {
            name
            legalName
            size
            website
            logoUrl
            status
            gstNumber
            registrationNo
            address {
              address
              city
              state
              pinCode
              country
              landmark
            }
            id
            contacts {
              name
              email
              phone
            }
            email
            phone
            employees
            isEmailVerified
            isPhoneVerified
          }
        }
      }
    }
  `;

  const variables: any = {
    type,
    password,
  };

  if (type === "EMAIL") {
    variables.email = emailOrPhone;
  } else {
    variables.phone = emailOrPhone;
  }

  return graphqlRequest<LoginResponse>(query, variables);
}

export async function updateCompany(
  data: CompanyInput,
  token: string
): Promise<GraphQLResponse<Company>> {
  const query = `
    mutation AddCompany($data: CompanyInput!) {
      addCompany(data: $data) {
        code
        success
        message
        data {
          name
          legalName
          id
          size
          website
          logoUrl
          status
          gstNumber
          registrationNo
          address {
            address
            city
            state
            pinCode
            country
            landmark
          }
          email
          phone
          employees
          isEmailVerified
          isPhoneVerified
          contacts {
            name
            email
            phone
          }
        }
      }
    }
  `;

  return graphqlRequest<Company>(query, { data }, token);
}
