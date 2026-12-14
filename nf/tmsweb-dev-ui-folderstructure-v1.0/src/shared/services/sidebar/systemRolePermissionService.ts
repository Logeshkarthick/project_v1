import { SystemRolePermissionsResponseDTO } from './systemRolePermissionsResponseDTO';
import { fetchWithAuth } from '@/shared/lib/fetchClient';
import { EMPLOYEE_API } from '@/constants/APIConstants/employee/employeeConstants';

export const getSystemRolePermissionsForEmployeeByEmailService = {
  getPermissionsForEmployee: async (email: string): Promise<SystemRolePermissionsResponseDTO> => {
    const res = await fetchWithAuth(`${EMPLOYEE_API.GET_EMPLOYEE_ROLES_AND_PERMISSIONS}/${email}`, {
      method: "GET",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch permissions: ${res.status}`);
    }

    return (await res.json()) as SystemRolePermissionsResponseDTO;
  },
};