/* eslint-disable comma-dangle */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-nested-ternary */
/* eslint-disable complexity */
import React, { useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "@hooks/useTranslation";
import { useForm, useWatch } from "react-hook-form";
import Input from "@/components/shared/input";
import TextAreaField from "@/components/shared/textArea";
import Card from "@/components/card";
import BreadCrumb from "@/components/breadcrumb";
import PrimaryButton from "@/components/shared/primaryButton";
import SecondaryButton from "@/components/shared/secondaryButton";
import { showSuccess } from "@/libs/react.toastify";
import { decryptId } from "@/utils/helpers";
import CustomFlexButtons from "@/components/shared/CustomFlexButtons";
import SelectField from "@/components/shared/select";
import { useBondsQueries } from "@/apis/bonds/query";
import { apis } from "@/apis/bonds/api";
import { handleBackendErrors } from "@/utils/helpers";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import Calender from "@assets/svgs/common/calendar.svg";
import ControlledTimeField from "@/components/shared/controlledDatePicker";
import { useCashierQueries } from "@/apis/cashier/query";
import { useBillQueries } from "@/apis/bills/query";
import { usePatientsQueries } from "@/apis/patients/query";
import { useEmployeeQueries } from "@/apis/employee/query";
export default function ActionVoucher() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const isShow = query.get("show") === "true";

  // console.log("locasda", location.state);

  // حالة إضافة
  const isAdd = location.pathname.endsWith("/add");

  // حالة تعديل
  const isEdit = Boolean(id);
  const { data: bondData } = useBondsQueries.GetOne({ id });
  const { data: cashierData, isLoading: isLoadingCashier } = useCashierQueries.GetAll({});
  const { data: billData, isLoading: isLoadingBill } = useBillQueries.GetAll({});
  const { data: userData, isLoading: isLoadingUser } = useEmployeeQueries.GetAll({});
  const { data: patientData, isLoading: isLoadingPatient } = usePatientsQueries.GetAll({});
  const schema = yup.object().shape({
    type: yup
      .object()
      .shape({
        label: yup.string().required(),
        value: yup.string().required(),
      })
      .required(t("validation.required")),
    no: yup.string().when("type", {
      is: type => type?.value === "pay",
      then: schema => schema.required(t("validation.required")),
      otherwise: schema => schema.nullable(),
    }),

    bill_id: yup
      .object()
      .shape({
        label: yup.string().nullable(),
        value: yup.mixed().nullable(),
      })
      .nullable(),

    cashier_id: yup
      .object()
      .shape({
        label: yup.string().required(),
        value: yup.mixed().required(),
      })
      .required(t("validation.required")),

    user_id: yup
      .object()
      .shape({
        label: yup.string().nullable(),
        value: yup.mixed().nullable(),
      })
      .nullable()
      .when("type", {
        is: type => type?.value === "salary",
        then: schema => schema.required(t("validation.required")),
        otherwise: schema => schema.nullable(),
      }),

    patient_id: yup
      .object()
      .shape({
        label: yup.string().nullable(),
        value: yup.mixed().nullable(),
      })
      .nullable(),

    total: yup.string().required(t("validation.required")),

    notes: yup.string().when("type", {
      is: type => type?.value !== "salary",
      then: schema => schema.required(t("validation.required")),
      otherwise: schema => schema.nullable(),
    }),
    date: yup.mixed().when("type", {
      is: type => type?.value === "salary",
      then: schema => schema.required(t("validation.required")),
      otherwise: schema => schema.nullable(),
    }),
  });
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      type: null,
      no: "",
      bill_id: null,
      cashier_id: null,
      user_id: null,
      patient_id: null,
      total: "",
      notes: "",
      description: "",
      date: null,
    },
  });
  const type = watch("type");

  const { data: bondNo } = useBondsQueries.GetNo({
    type: type?.value,
    enabled: type?.value === "catch" || type?.value === "salary",
  });

  const bondTypes = React.useMemo(
    () => [
      { label: t("voucher.pay"), value: "pay" },
      { label: t("voucher.catch"), value: "catch" },
      { label: t("voucher.salary"), value: "salary" },
    ],
    [t]
  );
  const cashierOptions = cashierData?.data?.map(item => ({
    label: item?.name,
    value: item.id,
  }));
  const userOptions = userData?.data?.map(item => ({
    label: item.full_name,
    value: item.id,
  }));
  const billOptions = billData?.data?.map(item => ({
    label: String(item.no || ""),
    value: item.id,
  }));
  const patientOptions = patientData?.data?.map(item => ({
    label: item.full_name,
    value: item.id,
  }));

  useEffect(() => {
    if (isAdd && type?.value) {
      if (type.value === "catch" || type.value === "salary") {
        if (bondNo?.data) {
          setValue("no", bondNo.data);
        }
      }
    }
  }, [type, bondNo, isAdd, setValue]);

  useEffect(() => {
    if ((isEdit || isShow) && bondData?.data) {
      const bond = bondData.data;
      const cashierOption = bond.cashier
        ? { label: bond.cashier.name, value: bond.cashier.id }
        : null;
      const patientOption = bond.patient
        ? { label: bond.patient.full_name, value: bond.patient.id }
        : null;
      const billOption = bond.bill ? { label: String(bond.bill?.no), value: bond.bill.id } : null;
      const userOption = bond.user ? { label: bond.user.full_name, value: bond.user.id } : null;

      reset({
        type: bondTypes.find(opt => opt.value === bond.type),
        no: bond.no,
        bill_id: billOption,
        cashier_id: cashierOption,
        user_id: userOption,
        patient_id: patientOption,
        total: bond.total,
        notes: bond.notes,
        description: bond.description,
        date: bond.date,
      });
    }
  }, [isEdit, bondData, reset, bondTypes]);

  useEffect(() => {
    if (location.state?.patient) {
      setValue("patient_id", {
        label: location.state?.patient.full_name,
        value: location.state?.patient.id,
      });
      setValue("type", bondTypes[1]);
      setValue("total", Number(location.state?.total));
    }
  }, [location?.state?.patient]);

  const onSubmit = async formData => {
    try {
      const payload = {
        ...formData,
        type: formData.type?.value,
        bill_id: formData.bill_id?.value || null,
        cashier_id: formData.cashier_id?.value,
        user_id: formData.user_id?.value || null,
        patient_id: formData.patient_id?.value || null,
        date: formData.date ? new Date(formData.date).toISOString().split("T")[0] : null,
      };

      if (formData.type?.value === "pay") {
        payload.no = formData.no;
      } else {
        delete payload.no;
      }

      let res;
      if (!isAdd) {
        res = await apis.update({ id, payload });
      } else {
        res = await apis.add({ payload });
      }

      showSuccess(res.data?.message);
      navigate(-1);
    } catch (error) {
      console.error("Error submitting form:", error);
      handleBackendErrors({ error, setError });
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  const TITLE = isAdd ? t("voucher.add") : isShow ? t("voucher.show") : t("voucher.edit");

  const BUTTONSLIST = [
    {
      show: !isShow,
      component: (
        <PrimaryButton
          text={!isAdd ? t("complaints.save2") : t("common.add")}
          type="submit"
          isSubmitting={isSubmitting}
        />
      ),
    },
    {
      show: !isShow,
      component: <SecondaryButton text={t("common.cancel2")} onClick={handleCancel} />,
    },
  ];

  return (
    <div>
      <BreadCrumb isAdd title={TITLE} link="/accounts/voucher" />
      <Card otherStyle={"!w-[80%]"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SelectField
              name="type"
              control={control}
              options={bondTypes}
              placeholder={t("voucher.voucher")}
              error={errors.type?.message}
              disabled={isShow || !!location.state?.patient}
            />

            {type?.value && (
              <>
                {type?.value === "pay" ? (
                  <Input
                    name="no"
                    control={control}
                    placeholder={t("voucher.no")}
                    error={errors.no?.message}
                    disable={isShow}
                    isNumberWithCommas
                  />
                ) : type?.value === "catch" || type?.value === "salary" ? (
                  <Input
                    name="no"
                    control={control}
                    placeholder={t("voucher.no")}
                    error={errors.no?.message}
                    readOnly
                    disabled={isShow || isEdit}
                  />
                ) : null}
              </>
            )}

            {type?.value === "pay" && (
              <SelectField
                name="bill_id"
                control={control}
                options={billOptions}
                placeholder={t("voucher.bill")}
                error={errors.bill_id?.message}
                loading={isLoadingBill}
                disabled={isShow}
              />
            )}

            {type?.value === "catch" && (
              <SelectField
                name="patient_id"
                control={control}
                options={patientOptions}
                placeholder={t("patient.name")}
                error={errors.patient_id?.message}
                loading={isLoadingPatient}
                disabled={isShow || !!location.state?.patient}
              />
            )}

            {type?.value === "salary" && (
              <SelectField
                name="user_id"
                control={control}
                options={userOptions}
                placeholder={t("employee.name")}
                error={errors.user_id?.message}
                loading={isLoadingUser}
                disabled={isShow}
              />
            )}

            <SelectField
              name="cashier_id"
              control={control}
              placeholder={t("cashier.name")}
              error={errors.cashier_id?.message}
              options={cashierOptions}
              loading={isLoadingCashier}
              disabled={isShow}
            />

            {type?.value === "salary" && (
              <ControlledTimeField
                name="date"
                control={control}
                placeholder={t("delayed.date")}
                errors={errors.date}
                icon={Calender}
                disable={isShow}
              />
            )}

            <Input
              name="total"
              control={control}
              placeholder={t("voucher.total")}
              error={errors.total?.message}
              disable={isShow}
              isNumberWithCommas
            />

            {type?.value && type?.value !== "salary" && (
              <Input
                name="notes"
                control={control}
                placeholder={t("voucher.statue")}
                error={errors.notes?.message}
                disable={isShow}
              />
            )}
          </div>

          <TextAreaField
            {...register("description")}
            placeholder={t("common.notes")}
            rows={3}
            variant="white"
            error={errors.description?.message}
            disable={isShow}
          />

          <CustomFlexButtons
            gap="gap-4"
            justify="justify-start"
            reverse={false}
            buttons={BUTTONSLIST}
          />
        </form>
      </Card>
    </div>
  );
}
