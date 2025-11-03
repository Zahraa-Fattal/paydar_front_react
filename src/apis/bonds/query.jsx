import { useQuery } from "@tanstack/react-query";
import { apis } from "./api";

const GetAll = ({ per_page, page, type, cashier_id, date_from, date_to, search }) => {
  const queryResult = useQuery({
    queryKey: ["get-all-bonds", per_page, page, type, cashier_id, date_from, date_to, search],
    queryFn: () => apis.getAll({ per_page, page, type, cashier_id, date_from, date_to, search }),
  });
  return queryResult;
};

const GetOne = ({ id }) => {
  const queryResult = useQuery({
    queryKey: ["get-one-bond", id],
    enabled: !!id && id > 0,
    queryFn: () => apis.getOne({ id }),
  });
  return queryResult;
};
const GetNo = ({ type }) => {
  const queryResult = useQuery({
    queryKey: ["get-no-bonds", type],
    queryFn: () => apis.getNo({ type }),
    enabled: !!type && (type === "catch" || type === "salary"),
  });
  return queryResult;
};

export const useBondsQueries = {
  GetAll,
  GetOne,
  GetNo,
};
