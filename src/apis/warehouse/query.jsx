import { useQuery } from "@tanstack/react-query";
import { apis } from "./api";

const GetAll = ({ per_page, page, city_id, name, address, search }) => {
  const queryResult = useQuery({
    queryKey: ["get-all-warehouses", per_page, page, city_id, name, address, search],
    queryFn: () => apis.getAll({ per_page, page, city_id, name, address, search }),
  });
  return queryResult;
};

const GetOne = ({ id }) => {
  const queryResult = useQuery({
    queryKey: ["get-one-warehouse", id],
    enabled: !!id && id > 0,
    queryFn: () => apis.getOne({ id }),
  });
  return queryResult;
};

export const useWarehouseQueries = {
  GetAll,
  GetOne,
};
