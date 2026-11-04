import { ApiResponse } from '../types/APITypes';
import { DueDateMessageRecord } from '../utils/dueDateMessage';
import { SERVER_URL } from './config';

export const fetchDueDateMessages = async (): Promise<
  ApiResponse<DueDateMessageRecord[]>
> => {
  try {
    const response = await fetch(`${SERVER_URL}/dueDateMessage`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const JSONresponse = await response.json();

    if (response.status !== 200) {
      throw new Error(JSONresponse.error || 'Failed to fetch due date message');
    }

    const data = Array.isArray(JSONresponse)
      ? JSONresponse
      : JSONresponse?.data ?? [];

    return { data, status: response.status };
  } catch (e: unknown) {
    return e as ApiResponse<DueDateMessageRecord[]>;
  }
};
