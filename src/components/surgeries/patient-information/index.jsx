/* eslint-disable complexity */
/* eslint-disable no-unused-vars */
import Card from "@/components/card";
import TitleOfSections from "../titleOfSections";
import { useTranslation } from "react-i18next";
import SelectField from "@/components/shared/select";
import Input from "@/components/shared/input";
import usePatients from "@/hooks/usePaitients";
import useEmployees from "@/hooks/useEmployess";
import { useEffect } from "react";
import { useWatch } from "react-hook-form";
import useCities from "@/hooks/useCities";

// eslint-disable-next-line complexity
const PatientInformation = ({ control, watch, setValue, errors, dirtyFields }) => {
  const { t } = useTranslation();
  const { isLoadingPatients: isLoadingPatients, items: patients } = usePatients();
  const { isLoadingPatients: isLoadingStates, items: stases } = useCities({});
  const { isLoadingPatients: isLoadingEmployees, items: employees } = useEmployees({
    type: "employee",
  });
  const { isLoadingEmployees: techs, items } = useEmployees({ type: "technician" });

  const filteredPatient = patients?.find(item => item.value === watch("patient_id")?.value);

  const patientId = useWatch({ control, name: "patient_id" });

  useEffect(() => {
    if (patientId?.value && dirtyFields?.patient_id) {
      const code1 = filteredPatient.first_phone_number_country_code || "";
      const code2 = filteredPatient.second_phone_number_country_code || "";
      const phone1 = filteredPatient.first_phone_number || "";
      const phone2 = filteredPatient.second_phone_number || "";

      // Combine code + number, e.g. +964789789786
      setValue("phone_number1", phone1 ? `${code1}${phone1}+` : "");
      setValue("phone_number2", phone2 ? `${code2}${phone2}+` : "-");

      setValue("city", {
        label: filteredPatient.state?.name || "",
        value: filteredPatient.state?.id || "",
      });
    }

    if (dirtyFields?.patient_id && !patientId?.value) {
      setValue("phone_number1", "");
      setValue("phone_number2", "");
      setValue("city", null);
    }
  }, [patientId?.value, dirtyFields?.patient_id]);

  // eslint-disable-next-line no-console
  return (
    <div className="grid gap-[16px]">
      <TitleOfSections title={t("surgeries.patient-information")} />
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SelectField
            name="technician_id"
            control={control}
            options={items}
            loading={techs}
            placeholder={t("complaints.t-name")}
            error={errors?.technician_id?.message || errors?.technician_id?.label?.message}
          />
          <SelectField
            name="patient_id"
            control={control}
            options={patients}
            loading={isLoadingPatients}
            placeholder={t("booking.patient")}
            error={errors?.patient_id?.message || errors?.patient_id?.label?.message}
          />
          <SelectField
            name="employee_id"
            control={control}
            options={employees}
            placeholder={t("surgeries.admin-of-name")}
            loading={isLoadingEmployees}
            error={errors?.employee_id?.message}
          />
          <Input
            name="phone_number1"
            control={control}
            disable
            placeholder={t("surgeries.phone-number")}
          />
          <Input
            name="phone_number2"
            control={control}
            disable
            placeholder={t("surgeries.phone-number2")}
          />
          <SelectField
            name="city"
            control={control}
            options={stases}
            disabled
            placeholder={t("users.city")}
          />
        </div>
      </Card>
    </div>
  );
};

export default PatientInformation;
