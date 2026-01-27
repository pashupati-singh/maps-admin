// const GRAPHQL_URL = "https://maps-gray.vercel.app/api/graphql";
// const GRAPHQL_URL = "https://maps-qon8.onrender.com/api/graphql";
 const GRAPHQL_URL = "http://localhost:4000/api/graphql";

export interface GraphQLResponse<T = any> {
  code: number;
  success: boolean;
  message: string;
  data?: T;
  lastPage?: number;
}

export interface PaginatedGraphQLResponse<T = any> extends GraphQLResponse<T> {
  lastPage?: number;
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
  totalUser?: number;
  totalDoc?: number;
  totalChemist?: number;
  totalPro?: number;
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

    // Check for unauthorized/token expiry
    const operationName = Object.keys(result.data)[0];
    const operationResult = result.data[operationName];
    
    if (operationResult?.code === 401 || 
        operationResult?.message?.toLowerCase().includes('unauthorized') || 
        operationResult?.message?.toLowerCase().includes('token expired') ||
        operationResult?.message?.toLowerCase().includes('invalid token')) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("company_data");
      localStorage.removeItem("dashboard_stats");
      window.location.href = "/login";
      throw new Error("Session expired. Please login again.");
    }

    return operationResult;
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
          totalUser
          totalDoc
          totalChemist
          totalPro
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

// User Management Types and Functions
export interface User {
  id: number;
  email: string;
  phone: string;
  name?: string;
  division?: string;
  role: "MR" | "ABM" | "ZM";
  status: "ACTIVE" | "BLOCKED" | "SUSPENDED";
  joiningDate: string;
}

export interface CreateUserInput {
  email: string;
  phone: string;
  joiningDate: string;
  password: string;
  role: "MR" | "ABM" | "ZM";
  status: "ACTIVE" | "BLOCKED" | "SUSPENDED";
}

export interface UpdateUserInput {
  id: number;
  name?: string;
  division?: string;
  role?: "MR" | "ABM" | "ZM";
  status?: "ACTIVE" | "BLOCKED" | "SUSPENDED";
  joiningDate?: string;
}

export async function createUser(
  data: CreateUserInput,
  token: string
): Promise<GraphQLResponse<User>> {
  const query = `
    mutation CreateUser($data: CreateUserInput!) {
      createUser(data: $data) {
        code
        success
        message
        data {
          email
          phone
          status
          role
          joiningDate
          company {
            name
            legalName
          }
        }
      }
    }
  `;

  return graphqlRequest<User>(query, { data }, token);
}

export async function updateUser(
  data: UpdateUserInput,
  token: string
): Promise<GraphQLResponse<User>> {
  const query = `
    mutation UpdateUser($data: UpdateUserInput!) {
      updateUser(data: $data) {
        code
        success
        message
        data {
          id
          email
          phone
          role
          name
          division
          status
          joiningDate
        }
      }
    }
  `;

  return graphqlRequest<User>(query, { data }, token);
}

export async function getUsers(
  token: string,
  page: number = 1,
  limit: number = 10,
  search?: string,
  role?: "MR" | "ABM" | "ZM",
  workingAreaId?: number
): Promise<GraphQLResponse<User[]> & { lastPage?: number }> {
  const query = `
    query GetUsers($page: Int, $limit: Int, $search: String, $role: UserRole, $workingAreaId: Int) {
      getUsers(page: $page, limit: $limit, search: $search, role: $role, workingAreaId: $workingAreaId) {
        code
        success
        message
        lastPage
        data {
          id
          email
          name
          division
          phone
          role
          status
          joiningDate
        }
      
      }
    }
  `;

  const variables: Record<string, any> = { page, limit };
  if (search) variables.search = search;
  if (role) variables.role = role;
  if (workingAreaId) variables.workingAreaId = workingAreaId;

  return graphqlRequest<User[]>(query, variables, token);
}

// Doctor Management Types and Functions
export interface DoctorAddress {
  id?: number;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
}

export interface DoctorCompany {
  email: string;
  phone: string;
  dob?: string;
  anniversary?: string;
  approxTarget?: number;
}

export interface Doctor {
  id: number;
  name: string;
  titles: string[];
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
  address?: DoctorAddress;
  companies?: DoctorCompany[];
}

export interface DoctorListItem {
  id: number;
  email: string;
  phone: string;
  dob?: string;
  anniversary?: string;
  approxTarget?: number;
  doctor: {
    name: string;
    titles: string[];
    status: "ACTIVE" | "INACTIVE" | "BLOCKED";
    address?: {
      address: string;
      city: string;
      state: string;
      pinCode: string;
      country: string;
      landmark?: string;
    };
  };
}

export interface ChemistListItem {
  id: number;
  email: string;
  phone: string;
  dob?: string;
  anniversary?: string;
  approxTarget?: number;
  chemist: {
    name: string;
    titles: string[];
    status: "ACTIVE" | "INACTIVE" | "BLOCKED";
    address?: {
      address: string;
      city: string;
      state: string;
      pinCode: string;
      country: string;
      landmark?: string;
    };
  };
}

export interface DoctorChemist {
  chemistCompany: {
    email: string;
    phone: string;
    dob?: string;
    anniversary?: string;
    chemist: {
      name: string;
      titles: string[];
    };
  };
}

export interface ChemistDoctor {
  doctorCompany: {
    email: string;
    phone: string;
    doctor: {
      name: string;
      titles: string[];
      status: string;
    };
  };
}

export interface DoctorDetail {
  doctor: {
    name: string;
    titles: string[];
    status: "ACTIVE" | "INACTIVE" | "BLOCKED";
    address: {
      id: number;
      address: string;
      city: string;
      state: string;
      pinCode: string;
      country: string;
      landmark?: string;
      latitude?: number;
      longitude?: number;
    };
  };
  approxTarget?: number;
  anniversary?: string;
  dob?: string;
  phone: string;
  email: string;
  doctorChemist?: DoctorChemist[];
}

export interface ChemistDetail {
  id: number;
  chemist: {
    name: string;
    titles: string[];
    status: "ACTIVE" | "INACTIVE" | "BLOCKED";
    address: {
      address: string;
      city: string;
      state: string;
      pinCode: string;
      country: string;
      landmark?: string;
      latitude?: number;
      longitude?: number;
    };
  };
  phone: string;
  email: string;
  dob?: string;
  anniversary?: string;
  approxTarget?: number;
  doctorChemist?: ChemistDoctor[];
}

export interface UpdateDoctorCompanyInput {
  doctorCompanyId: number;
  email?: string;
  phone?: string;
  dob?: string;
  anniversary?: string;
  approxTarget?: number;
}

// Product Management Types and Functions
export interface ProductDetails {
  mrp?: number;
  size?: string;
  category?: string;
  strength?: string;
  dosageForm?: string;
  expiryDate?: string;
  description?: string;
  genericName?: string;
  manufacturer?: string;
  manufacturingDate?: string;
  [key: string]: any; // Allow additional dynamic fields
}

export interface Product {
  id: number;
  name: string;
  type: string;
  salt: string;
  details: ProductDetails;
}

export async function getProductsByCompany(
  token: string,
  page: number = 1,
  limit: number = 10,
  search?: string
): Promise<GraphQLResponse<Product[]> & { lastPage?: number }> {
  const query = `
    query GetProductsByCompany($page: Int, $limit: Int, $search: String) {
      getProductsByCompany(page: $page, limit: $limit, search: $search) {
        code
        success
        message
        lastPage
        data {
          id
          name
          type
          salt
          details
        }
      }
    }
  `;

  const variables: Record<string, any> = { page, limit };
  if (search) variables.search = search;

  return graphqlRequest<Product[]>(query, variables, token);
}

export interface UpdateChemistCompanyInput {
  chemistCompanyId: number;
  email?: string;
  phone?: string;
  dob?: string;
  anniversary?: string;
  approxTarget?: number;
}

export interface CreateDoctorInput {
  name: string;
  titles: string[];
  status: "ACTIVE" | "INACTIVE" | "BLOCKED";
  address: {
    address: string;
    city: string;
    state: string;
    pinCode: string;
    country: string;
    landmark?: string;
    latitude?: number;
    longitude?: number;
  };
  email: string;
  phone: string;
  dob?: string;
  anniversary?: string;
}

export interface UpdateDoctorInput {
  doctorId: number;
  name?: string;
  titles?: string[];
  status?: "ACTIVE" | "INACTIVE" | "BLOCKED";
  address?: {
    address: string;
    city: string;
    state: string;
    pinCode: string;
    country: string;
    landmark?: string;
    latitude?: number;
    longitude?: number;
  };
  email?: string;
  phone?: string;
  dob?: string;
  anniversary?: string;
}

export async function getDoctors(
  token: string,
  page: number = 1,
  limit: number = 20,
  search?: string,
  workingAreaId?: number
): Promise<GraphQLResponse<DoctorListItem[]> & { lastPage?: number }> {
  const query = `
    query Doctors($page: Int, $limit: Int, $search: String, $workingAreaId: Int) {
      doctors(page: $page, limit: $limit, search: $search, workingAreaId: $workingAreaId) {
        code
        success
        message
        lastPage
        doctors {
          id
          email
          phone
          dob
          anniversary
          doctor {
            name
            titles
            status
            address {
              address
              city
              state
              pinCode
              country
              landmark
            }
          }
        }
      }
    }
  `;

  const variables: Record<string, any> = { page, limit };
  if (search) variables.search = search;
  if (workingAreaId) variables.workingAreaId = workingAreaId;

  const result = await graphqlRequest<any>(query, variables, token) as any;
  return {
    code: result.code,
    success: result.success,
    message: result.message,
    data: result.doctors,
    lastPage: result.lastPage,
  };
}

export async function getDoctorById(
  doctorId: number,
  token: string
): Promise<GraphQLResponse<DoctorDetail>> {
  const query = `
    query Doctor($doctorId: Int!) {
      doctor(id: $doctorId) {
        code
        success
        message
        data {
          doctor {
            name
            titles
            status
            address {
              id
              address
              city
              state
              pinCode
              country
              landmark
              latitude
              longitude
            }
          }
          approxTarget
          anniversary
          dob
          phone
          email
          doctorChemist {
            chemistCompany {
              email
              phone
              dob
              anniversary
              chemist {
                name
                titles
              }
            }
          }
        }
      }
    }
  `;

  return graphqlRequest<DoctorDetail>(query, { doctorId }, token);
}

export async function createDoctor(
  input: CreateDoctorInput,
  token: string
): Promise<GraphQLResponse<Doctor>> {
  const query = `
    mutation CreateDoctor($input: CreateDoctorInput!) {
      createDoctor(input: $input) {
        code
        success
        message
        doctor {
          id
          name
          titles
          status
          address {
            address
            city
            state
            pinCode
            country
            landmark
            latitude
            longitude
          }
          companies {
            email
            phone
            approxTarget
          }
        }
      }
    }
  `;

  const result = await graphqlRequest<any>(query, { input }, token);
  return {
    ...result,
    data: result.data?.doctor || result.data,
  };
}

export async function updateDoctor(
  input: UpdateDoctorInput,
  token: string
): Promise<GraphQLResponse<Doctor>> {
  const query = `
    mutation UpdateDoctor($input: UpdateDoctorInput!) {
      updateDoctor(input: $input) {
        code
        success
        message
        doctor {
          id
          name
          titles
          status
          address {
            address
            city
            state
            pinCode
            country
            landmark
            latitude
            longitude
          }
          companies {
            email
            phone
            dob
            anniversary
          }
        }
      }
    }
  `;

  const result = await graphqlRequest<any>(query, { input }, token);
  return {
    ...result,
    data: result.data?.doctor || result.data,
  };
}

export async function updateDoctorCompany(
  input: UpdateDoctorCompanyInput,
  token: string
): Promise<GraphQLResponse<any>> {
  const query = `
    mutation UpdateDoctorCompanyWithDocComId($input: UpdateDoctorCompanyInput!) {
      updateDoctorCompanyWithDocComId(input: $input) {
        code
        success
        message
        doctorCompany {
          id
          email
          phone
          dob
          anniversary
          approxTarget
          doctor {
            id
            name
            titles
            status
          }
        }
      }
    }
  `;

  const result = await graphqlRequest<any>(query, { input }, token);
  return {
    ...result,
    data: result.data?.doctorCompany || result.data,
  };
}

// Chemist Management Functions
export async function getChemists(
  token: string,
  page: number = 1,
  limit: number = 20,
  search?: string,
  workingAreaId?: number
): Promise<GraphQLResponse<ChemistListItem[]> & { lastPage?: number }> {
  const query = `
    query Chemists($page: Int, $limit: Int, $search: String, $workingAreaId: Int) {
      chemists(page: $page, limit: $limit, search: $search, workingAreaId: $workingAreaId) {
        code
        success
        message
        lastPage
        chemists {
          id
          email
          phone
          dob
          anniversary
          approxTarget
          chemist {
            name
            titles
            status
            address {
              address
              city
              state
              pinCode
              country
              landmark
            }
          }
        }
      }
    }
  `;

  const variables: Record<string, any> = { page, limit };
  if (search) variables.search = search;
  if (workingAreaId) variables.workingAreaId = workingAreaId;

  const result = await graphqlRequest<any>(query, variables, token) as any;
  return {
    code: result.code,
    success: result.success,
    message: result.message,
    data: result.chemists,
    lastPage: result.lastPage,
  };
}

export async function getChemistById(
  chemistId: number,
  token: string
): Promise<GraphQLResponse<ChemistDetail>> {
  const query = `
    query Chemist($chemistId: Int!) {
      chemist(id: $chemistId) {
        code
        success
        message
        data {
          id
          chemist {
            name
            titles
            status
            address {
              address
              city
              state
              pinCode
              country
              landmark
              latitude
              longitude
            }
          }
          phone
          email
          dob
          anniversary
          approxTarget
          doctorChemist {
            doctorCompany {
              email
              phone
              doctor {
                name
                titles
                status
              }
            }
          }
        }
      }
    }
  `;

  return graphqlRequest<ChemistDetail>(query, { chemistId }, token);
}

export async function updateChemistCompany(
  input: UpdateChemistCompanyInput,
  token: string
): Promise<GraphQLResponse<any>> {
  const query = `
    mutation UpdateChemistCompanyWithChemComId($input: UpdateChemistCompanyInput!) {
      updateChemistCompanyWithChemComId(input: $input) {
        code
        success
        message
        chemistCompany {
          id
          email
          phone
          dob
          anniversary
          approxTarget
          chemist {
            id
            name
            titles
            status
          }
        }
      }
    }
  `;

  const result = await graphqlRequest<any>(query, { input }, token);
  return {
    ...result,
    data: result.data?.chemistCompany || result.data,
  };
}

// Working Area Types and Functions
export interface WorkingArea {
  id: number;
  state: string | null;
  city: string | null;
  district: string | null;
  workingArea: string | null;
}

export interface CreateWorkingAreaInput {
  state: string;
  city: string;
  district: string;
  workingArea: string;
}

export interface UpdateWorkingAreaInput {
  id: number;
  state?: string | null;
  city?: string | null;
  district?: string | null;
  workingArea?: string | null;
}

export async function createWorkingArea(
  token: string,
  data: CreateWorkingAreaInput
): Promise<GraphQLResponse<any>> {
  const query = `
    mutation CreateWorkingArea($data: CreateWorkingAreaInput!) {
      createWorkingArea(data: $data) {
        code
        success
        message
      }
    }
  `;

  return graphqlRequest(query, { data }, token);
}

export async function getWorkingAreasByCompanyId(
  token: string,
  page: number = 1,
  limit: number = 10
): Promise<PaginatedGraphQLResponse<WorkingArea[]>> {
  const query = `
    query GetWorkingAreasByCompanyId($page: Int, $limit: Int) {
      getWorkingAreasByCompanyId(page: $page, limit: $limit) {
        code
        success
        message
        lastPage
        data {
          id
          state
          city
          district
          workingArea
        }
      }
    }
  `;

  const result = await graphqlRequest<any>(query, { page, limit }, token);
  return {
    code: result.code,
    success: result.success,
    message: result.message,
    data: result.data,
    lastPage: result?.lastPage || 0,
  };
}

export async function updateWorkingArea(
  token: string,
  data: UpdateWorkingAreaInput
): Promise<GraphQLResponse<any>> {
  const query = `
    mutation UpdateWorkingArea($data: UpdateWorkingAreaInput!) {
      updateWorkingArea(data: $data) {
        code
        success
        message
      }
    }
  `;

  return graphqlRequest(query, { data }, token);
}

export async function deleteWorkingArea(
  token: string,
  id: number
): Promise<GraphQLResponse<any>> {
  const query = `
    mutation DeleteWorkingArea($deleteWorkingAreaId: Int!) {
      deleteWorkingArea(id: $deleteWorkingAreaId) {
        code
        success
        message
      }
    }
  `;

  return graphqlRequest(query, { deleteWorkingAreaId: id }, token);
}

// Assignment Types and Functions
export interface AssignEntitiesToWorkingAreaInput {
  workingAreaId: number;
  doctorCompanyIds: number[];
  chemistCompanyIds: number[];
  userIds: number[];
}

export async function assignEntitiesToWorkingArea(
  token: string,
  data: AssignEntitiesToWorkingAreaInput
): Promise<GraphQLResponse<any>> {
  const query = `
    mutation AssignEntitiesToWorkingArea($data: AssignEntitiesToWorkingAreaInput!) {
      assignEntitiesToWorkingArea(data: $data) {
        code
        success
        message
      }
    }
  `;

  return graphqlRequest(query, { data }, token);
}

// Working Area Data Types
export interface WorkingAreaUser {
  id?: number;
  name?: string;
  role: string;
  phone: string;
  isInWorkingArea: boolean;
}

export interface WorkingAreaDoctorCompany {
  id?: number;
  email: string;
  doctor: {
    name: string;
    titles: string[];
  };
  isInWorkingArea: boolean;
}

export interface WorkingAreaChemistCompany {
  id?: number;
  phone: string;
  chemist: {
    name: string;
    titles: string[];
  };
  isInWorkingArea: boolean;
}

export interface WorkingAreaData {
  user: WorkingAreaUser[];
  doctorCompany: WorkingAreaDoctorCompany[];
  chemistCompany: WorkingAreaChemistCompany[];
}

export async function getWorkingAreaData(
  token: string,
  workingAreaId: number
): Promise<GraphQLResponse<WorkingAreaData>> {
  const query = `
    query GetWorkingAreaData($workingAreaId: Int!) {
      getWorkingAreaData(workingAreaId: $workingAreaId) {
        code
        success
        message
        data {
          user {
            id
            name
            role
            phone
            isInWorkingArea
          }
          doctorCompany {
            id
            email
            doctor {
              name
              titles
            }
            isInWorkingArea
          }
          chemistCompany {
            id
            phone
            chemist {
              name
              titles
            }
            isInWorkingArea
          }
        }
      }
    }
  `;

  const result = await graphqlRequest<any>(query, { workingAreaId }, token);
  return {
    code: result.code,
    success: result.success,
    message: result.message,
    data: result.data,
  };
}

export interface DateWiseCalendar {
  date: string;
  type: string;
  reason?: string;
}

export interface CompanyCalendarData {
  DateWiseCalendar: DateWiseCalendar[];
}

export interface UpsertCompanyCalendarInput {
  month: string;
  year: number;
  dateWiseCalendar: DateWiseCalendar[];
}

export async function getCompanyCalendar(
  token: string,
  year: number
): Promise<GraphQLResponse<CompanyCalendarData>> {
  const query = `
    query GetCompanyCalendar($year: Int!) {
      getCompanyCalendar(year: $year) {
        code
        success
        message
        data {
          DateWiseCalendar {
            date
            type
            reason
          }
        }
      }
    }
  `;

  return graphqlRequest<CompanyCalendarData>(query, { year }, token);
}

export async function upsertCompanyCalendars(
  token: string,
  data: UpsertCompanyCalendarInput[]
): Promise<GraphQLResponse<any>> {
  const query = `
    mutation UpsertCompanyCalendars($data: [UpsertCompanyCalendarInput!]!) {
      upsertCompanyCalendars(data: $data) {
        code
        success
        message
      }
    }
  `;

  return graphqlRequest<any>(query, { data }, token);
}

// Daily Plans Types and Functions
export interface DailyPlanMember {
  name: string;
  phone: string;
  role: string;
  image?: string | null;
}

export interface DailyPlanWorkingArea {
  state: string;
  city: string;
  district: string;
  workingArea: string;
}

export interface DailyPlan {
  id: number;
  isApproved: boolean;
  workTogether: boolean;
  isWorkTogetherConfirmed: boolean;
  isRejected: boolean;
  planDate: string; // timestamp as string
  notes?: string | null;
  mr: DailyPlanMember;
  abm?: DailyPlanMember | null;
  WorkingArea: DailyPlanWorkingArea;
  createdBy: string;
}

export interface DailyPlanDoctor {
  dcr: boolean;
  status: "pending" | "completed" | "failed" | "missed";
  DoctorCompany: {
    email: string;
    doctor: {
      name: string;
      titles: string[];
    };
  };
}

export interface DailyPlanChemist {
  dcr: boolean;
  status: "pending" | "completed" | "failed" | "missed";
  ChemistCompany: {
    email: string;
    phone: string;
    chemist: {
      name: string;
    };
  };
}

export interface DailyPlanDetail {
  createdBy: string;
  doctors: DailyPlanDoctor[];
  chemists: DailyPlanChemist[];
  WorkingArea: DailyPlanWorkingArea;
}

export interface DailyPlanCompanyFilter {
  memberId?: number;
  memberRole?: "MR" | "ABM" | "ZM";
  workingAreaId?: number;
  startDate?: string; // DD/MM/YYYY format
  endDate?: string; // DD/MM/YYYY format
}

export async function getDailyPlansByCompanyId(
  token: string,
  filter?: DailyPlanCompanyFilter
): Promise<GraphQLResponse<DailyPlan[]>> {
  const query = `
    query GetDailyPlansByCompanyId($filter: DailyPlanCompanyFilter) {
      getDailyPlansByCompanyId(filter: $filter) {
        code
        message
        success
        data {
          id
          isApproved
          workTogether
          isWorkTogetherConfirmed
          isRejected
          planDate
          notes
          mr {
            phone
            role
            name
            image
          }
          abm {
            name
            phone
            role
          }
          WorkingArea {
            state
            city
            district
            workingArea
          }
            createdBy
        }
      }
    }
  `;

  return graphqlRequest<DailyPlan[]>(query, { filter }, token);
}

export async function getDailyPlanById(
  token: string,
  id: number
): Promise<GraphQLResponse<DailyPlanDetail>> {
  const query = `
    query GetDailyPlanById($getDailyPlanByIdId: Int!) {
      getDailyPlanById(id: $getDailyPlanByIdId) {
        code
        success
        message
        data {
          createdBy
          doctors {
            dcr
            DoctorCompany {
              email
              doctor {
                name
                titles
              }
            }
            status
          }
          chemists {
            status
            dcr
            ChemistCompany {
              email
              phone
              chemist {
                name
              }
            }
          }
          WorkingArea {
            state
            city
            district
            workingArea
          }
        }
      }
    }
  `;

  return graphqlRequest<DailyPlanDetail>(query, { getDailyPlanByIdId: id }, token);
}
