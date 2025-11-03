import { useQuery } from "@tanstack/react-query";
import { apis } from "./api";

const GetAll = ({ per_page, page, search, section, booking_via, service_id, status, date }) => {
  const queryResult = useQuery({
    queryKey: [
      "get-all-injections-booking",
      per_page,
      page,
      search,
      section,
      booking_via,
      service_id,
      status,
      date,
    ],
    queryFn: () =>
      apis.getAll({ per_page, page, search, section, booking_via, service_id, status, date }),
  });
  return queryResult;
};

const GetOne = ({ id }) => {
  const queryResult = useQuery({
    queryKey: ["get-injections-booking", id],
    enabled: !!id && id > 0,
    queryFn: () => apis.getOne({ id }),
  });
  return queryResult;
};

export const useInjectionsQueries = {
  GetAll,
  GetOne,
};
