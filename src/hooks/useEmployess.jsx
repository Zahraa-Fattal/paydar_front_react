import { useEmployeeQueries } from "@/apis/employee/query";

const useEmployees = ({ type }) => {
  const { data, isLoading } = useEmployeeQueries.GetAll({ type });
  const mappedArray = data?.data?.map(item => ({
    label: item.full_name,
    value: item.id,
  }));
  return { isLoadingEmployees: isLoading, items: mappedArray };
};

export default useEmployees;
