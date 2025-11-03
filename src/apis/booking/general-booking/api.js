import ApiInstance from "@/constants/api-instance";
import { ROUTES } from "./routes";

const getAll = async ({
  per_page,
  page,
  section,
  search,
  booking_via,
  service_id,
  status,
  date,
  employee_id,
  technician_id,
  patient_id,
}) => {
  const params = {
    "filter[search]": search,
    "filter[section]": section,
    "filter[booking_via]": booking_via,
    "filter[service_id]": service_id,
    "filter[status]": status,
    "filter[date]": date,
    "filter[employee_id]": employee_id,
    "filter[technician_id]": technician_id,
    "filter[patient_id]": patient_id,
  };
  const { data } = await ApiInstance.get(ROUTES.GET, { params: { per_page, page, ...params } });
  return data;
};

const getOne = async ({ id }) => {
  const { data } = await ApiInstance.get(`${ROUTES.GET}/${id}`);
  return { data };
};

const geteAvailableSlots = async ({ date, technician_id, booing_id }) => {
  const { data } = await ApiInstance.get("/bookings/available-slots", {
    params: { technician_id, date, booking_id: booing_id },
  });
  return { data };
};

const add = async ({ payload }) => {
  const { data } = await ApiInstance.post(`${ROUTES.GET}`, payload);
  return { data };
};

const update = async ({ id, payload }) => {
  const { data } = await ApiInstance.patch(`${ROUTES.GET}/${id}`, payload);
  return { data };
};

const changeStatus = async ({ id, status }) => {
  const { data } = await ApiInstance.patch(`${ROUTES.GET}/${id}/status`, { status });
  return { data };
};

const approve = async ({ id }) => {
  const { data } = await ApiInstance.patch(`${ROUTES.GET}/${id}/approve`);
  return { data };
};

const cancel = async ({ id, cancel_reason }) => {
  const { data } = await ApiInstance.patch(`${ROUTES.GET}/${id}/cancel`, { cancel_reason });
  return { data };
};

const deleteApi = async ({ id, payload }) => {
  const { data } = await ApiInstance.delete(`${ROUTES.GET}/${id}`, payload);
  return { data };
};

export const apis = {
  getAll,
  getOne,
  deleteApi,
  add,
  update,
  approve,
  cancel,
  changeStatus,
  geteAvailableSlots,
};
