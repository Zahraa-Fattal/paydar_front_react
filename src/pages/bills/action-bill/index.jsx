/* eslint-disable indent */
/* eslint-disable comma-dangle */
/* eslint-disable curly */
/* eslint-disable no-nested-ternary */
/* eslint-disable complexity */
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useTranslation } from "@hooks/useTranslation";
import { useForm, useFieldArray } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import Input from "@/components/shared/input";
import Card from "@/components/card";
import BreadCrumb from "@/components/breadcrumb";
import PrimaryButton from "@/components/shared/primaryButton";
import SecondaryButton from "@/components/shared/secondaryButton";
import CustomFlexButtons from "@/components/shared/CustomFlexButtons";
import SelectField from "@/components/shared/select";
import ControlledTimeField from "@/components/shared/controlledDatePicker";
import Calender from "@assets/svgs/common/calendar.svg";
import { apis } from "@/apis/bills/api";
import { useCashierQueries } from "@/apis/cashier/query";
import { useBillQueries } from "@/apis/bills/query";
import { useMaterialQueries } from "@/apis/items/query";
import { showSuccess } from "@/libs/react.toastify";
import { handleBackendErrors } from "@/utils/helpers";

export default function ActionBill() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { id } = useParams();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const isShow = query.get("show") === "true";
  const isAdd = location.pathname.endsWith("/add");
  const isEdit = Boolean(id);

  const { data: billData } = useBillQueries.GetOne({ id });
  const { data: casierData, isLoading: isLoadingCashier } = useCashierQueries.GetAll({});
  const { data: itemData, isLoading: isLoadingMaterial } = useMaterialQueries.GetAll({});

  const getDetailSchema = () =>
    yup.object().shape({
      material_id: yup
        .object()
        .shape({
          label: yup.string().required(t("validation.required")),
          value: yup.number().required(t("validation.required")),
        })
        .nullable(),
      quantity: yup
        .number()
        .typeError(t("validation.mustBeNumber"))
        .moreThan(0, t("validation.mustBeGreaterThanZero"))
        .nullable(),
      purchase_price: yup
        .number()
        .typeError(t("validation.mustBeNumber"))
        .moreThan(0, t("validation.mustBeGreaterThanZero"))
        .nullable(),
      selling_price: yup
        .number()
        .typeError(t("validation.mustBeNumber"))
        .moreThan(0, t("validation.mustBeGreaterThanZero"))
        .nullable(),
    });

  // // Main bill schema
  // const getSchema = () =>
  //   yup.object().shape({
  //     no: yup.string().required(t("validation.required")),
  //     date: yup.string().required(t("validation.required")),
  //     total: yup
  //       .number()
  //       .required(t("validation.required"))
  //       .typeError(t("validation.mustBeNumber")),
  //     paid_amount: yup
  //       .number()
  //       .required(t("validation.required"))
  //       .typeError(t("validation.mustBeNumber"))
  //       .min(0, t("validation.mustBePositive"))
  //       .test(
  //         "is-less-than-or-equal-total",
  //         t("validation.paidAmountExceedsTotal"),
  //         function (value) {
  //           const { total } = this.parent;
  //           return total === null || value <= total;
  //         }
  //       ),
  //     cashier_id: yup
  //       .object()
  //       .shape({
  //         label: yup.string().required(t("validation.required")),
  //         value: yup.number().required(t("validation.required")),
  //       })
  //       .required(t("validation.required")),
  //     details: yup.array().of(getDetailSchema()),
  //   });

  const getSchema = () =>
    yup.object().shape({
      no: yup.string().required(t("validation.required")),
      date: yup.string().required(t("validation.required")),
      total: yup
        .number()
        .required(t("validation.required"))
        .typeError(t("validation.mustBeNumber")),
      paid_amount: yup
        .number()
        .required(t("validation.required"))
        .typeError(t("validation.mustBeNumber"))
        .min(0, t("validation.mustBePositive"))
        .test(
          "is-less-than-or-equal-total",
          t("validation.paidAmountExceedsTotal"),
          function (value) {
            const { total } = this.parent;
            return total === null || value <= total;
          }
        ),
      cashier_id: yup
        .object()
        .shape({
          label: yup.string().required(t("validation.required")),
          value: yup.number().required(t("validation.required")),
        })
        .required(t("validation.required")),
      // details: yup.array().of(
      //   yup.object().shape({
      //     material_id: yup.object().nullable(),
      //     quantity: yup.number().nullable(),
      //     purchase_price: yup.number().nullable(),
      //     selling_price: yup.number().nullable(),
      //   })
      // ),
      // details: yup.array().of(
      //   yup
      //     .object()
      //     .shape({
      //       material_id: yup.object().nullable(),
      //       quantity: yup
      //         .number()
      //         .typeError(t("validation.mustBeNumber"))
      //         .moreThan(0, t("validation.mustBeGreaterThanZero"))
      //         .nullable(),
      //       purchase_price: yup
      //         .number()
      //         .typeError(t("validation.mustBeNumber"))
      //         .moreThan(0, t("validation.mustBeGreaterThanZero"))
      //         .nullable(),
      //       selling_price: yup
      //         .number()
      //         .typeError(t("validation.mustBeNumber"))
      //         .moreThan(0, t("validation.mustBeGreaterThanZero"))
      //         .nullable(),
      //     })
      //     .test("skip-first-row", t("validation.required"), function (value, context) {
      //       const index = context.options.index; // فهرس الصف الحالي
      //       if (index === 0) return true; // تجاهل الصف الأول
      //       // باقي الصفوف تتحقق من material_id
      //       return !!value.material_id?.value;
      //     })
      // ),
    });

  const {
    control,
    watch,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(getSchema()),
    defaultValues: {
      no: "",
      date: "",
      total: "",
      paid_amount: "",
      notes: "",
      cashier_id: null,
      details: [
        {
          material_id: null,
          quantity: "",
          purchase_price: "",
          selling_price: "",
        },
      ],
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const { fields, append, remove, prepend } = useFieldArray({
    control,
    name: "details",
  });

  const details = watch("details");
  const [confirmedRows, setConfirmedRows] = useState(0);

  const cashierOptions = casierData?.data?.map(item => ({
    label: item.name,
    value: item.id,
  }));

  const itemsOptions = itemData?.data?.map(item => ({
    label: item.name,
    value: item.id,
    purchase_price: item.purchase_price,
    selling_price: item.selling_price,
  }));

  const handleItemChange = (selectedOption, index) => {
    if (selectedOption) {
      const selectedItem = itemData?.data?.find(item => item.id === selectedOption.value);
      if (selectedItem) {
        setValue(`details.${index}.purchase_price`, selectedItem.purchase_price || "");
        setValue(`details.${index}.selling_price`, selectedItem.selling_price || "");
        setValue(`details.${index}.material_id`, {
          label: selectedItem.name,
          value: selectedItem.id,
        });
        clearErrors(`details.${index}.material_id`);
        clearErrors(`details.${index}.purchase_price`);
        clearErrors(`details.${index}.selling_price`);
      }
    } else {
      setValue(`details.${index}.purchase_price`, "");
      setValue(`details.${index}.selling_price`, "");
    }
  };

  useEffect(() => {
    if (billData && (isEdit || isShow)) {
      const emp = billData.data;
      const cashierOption = emp.cashier ? { label: emp.cashier.name, value: emp.cashier.id } : null;

      reset({
        no: emp.no || "",
        date: emp.date || "",
        cashier_id: cashierOption,
        total: emp.total || "",
        notes: emp.notes || "",
        paid_amount: emp.paid_amount || "",
        details:
          emp.details?.map(detail => ({
            material_id: { value: detail.material?.id, label: detail.material?.name },
            quantity: detail.quantity || "",
            purchase_price: detail.purchase_price || "",
            selling_price: detail.selling_price || "",
          })) || [],
      });
      setConfirmedRows(emp.details?.length || 0);
    }
  }, [billData, isEdit, reset]);

  // const validateLastRow = async index => {
  //   try {
  //     await getDetailSchema().validate(details[index], { abortEarly: false });
  //     return true;
  //   } catch (err) {
  //     err.inner?.forEach(e => {
  //       setError(`details.${index}.${e.path}`, { type: "manual", message: e.message });
  //     });
  //     return false;
  //   }
  // };
  const validateLastRow = async index => {
    const lastDetail = details[index];

    // تحقق إذا كان material_id فارغ
    if (!lastDetail.material_id?.value) {
      setError("details", {
        type: "manual",
        message: t("validation.required"), // رسالة خطأ عامة
      });
      return false;
    }

    // إزالة الخطأ إذا المادة موجودة
    clearErrors("details");

    try {
      await getDetailSchema().validate(lastDetail, { abortEarly: false });
      return true;
    } catch (err) {
      // إذا كانت هناك أخطاء أخرى
      err.inner?.forEach(e => {
        setError(`details.${index}.${e.path}`, { type: "manual", message: e.message });
      });
      return false;
    }
  };

  const addDetailRow = () => {
    // تحقق من كل الصفوف الحالية
    const incompleteRow = details.find(detail => !detail.material_id?.value);

    if (incompleteRow) {
      setError("details", {
        type: "manual",
        message: t("validation.required"), // رسالة عامة
      });
      return; // يمنع إضافة أي صف جديد
    }

    // إزالة أي خطأ سابق
    clearErrors("details");

    // إضافة صف جديد فارغ
    prepend({
      material_id: null,
      quantity: "",
      purchase_price: "",
      selling_price: "",
      isNew: true,
    });

    // تحديث الصفوف المؤكدة
    setConfirmedRows(prev => prev + 1);
  };

  const removeDetailRow = index => {
    if (fields.length > 1) {
      remove(index);
      setConfirmedRows(prev => prev - 1);
    }
  };

  const onSubmit = async data => {
    try {
      const submitData = {
        ...data,
        cashier_id: data.cashier_id.value,
        details: data.details
          .filter(item => item.material_id?.value)
          .map(detail => ({
            material_id: detail.material_id?.value,
            quantity: detail.quantity,
            purchase_price: detail.purchase_price,
            selling_price: detail.selling_price,
          })),
      };

      if (!isAdd) {
        const res = await apis.update({ id, payload: submitData });
        showSuccess(res.data?.message);
      } else {
        const res = await apis.add({ payload: submitData });
        showSuccess(res.data?.message);
      }
      navigate(-1);
    } catch (error) {
      handleBackendErrors({ error, setError });
    }
  };

  const handleCancel = () => navigate(-1);

  const TITLE = isAdd ? t("bills.add") : isShow ? t("bills.show") : t("bills.edit");

  const BUTTONSLIST = [
    {
      show: !isShow,
      component: (
        <PrimaryButton
          text={!isAdd ? t("complaints.save2") : t("common.add")}
          type="submit"
          isSubmitting={isSubmitting}
          disabled={confirmedRows === 0}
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
      <BreadCrumb isAdd title={TITLE} link="/accounts/bills" />
      <Card otherStyle={"!w-[80%]"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              name="no"
              control={control}
              placeholder={t("bills.no")}
              error={errors.no?.message}
              isNumberWithCommas
              disable={isShow}
            />
            <ControlledTimeField
              name="date"
              placeholder={t("bills.date")}
              control={control}
              errors={errors?.date}
              icon={Calender}
              disable={isShow}
            />
            <SelectField
              name="cashier_id"
              control={control}
              options={cashierOptions}
              placeholder={t("cashier.name")}
              error={errors.cashier_id?.message}
              isLoading={isLoadingCashier}
              disabled={isShow}
            />
            <Input
              name="total"
              control={control}
              placeholder={t("cashier.total")}
              error={errors.total?.message}
              isNumberWithCommas
              disable={isShow}
            />
            <Input
              name="paid_amount"
              control={control}
              placeholder={t("bills.paid")}
              error={errors.paid_amount?.message}
              isNumberWithCommas
              disable={isShow}
            />
            <Input
              name="notes"
              control={control}
              placeholder={t("common.notes")}
              error={errors.notes?.message}
              disable={isShow}
            />
          </div>

          <div className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[1rem] font-main mb-4">{t("sidebar.items")}</h3>
              <PrimaryButton
                type="button"
                text={t("bills.addItem")}
                onClick={addDetailRow}
                disabled={isShow}
              />
            </div>
            {errors.details?.message && (
              <p className="text-red-500 text-sm mb-2">{errors.details.message}</p>
            )}
            {fields.map((field, index) => {
              const selectedMaterialIds = details
                .filter((_, i) => i !== index)
                .map(d => d.material_id?.value)
                .filter(Boolean);

              const filteredItemsOptions = itemsOptions?.filter(
                item => !selectedMaterialIds.includes(item.value)
              );

              return (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <SelectField
                    name={`details.${index}.material_id`}
                    control={control}
                    options={filteredItemsOptions}
                    placeholder={t("hair.item-name")}
                    error={errors.details?.[index]?.material_id?.message}
                    isLoading={isLoadingMaterial}
                    disabled={isShow /* remove || index < confirmedRows */}
                    onChange={selectedOption => handleItemChange(selectedOption, index)}
                  />
                  <Input
                    name={`details.${index}.quantity`}
                    control={control}
                    placeholder={t("hair.quantity")}
                    error={errors.details?.[index]?.quantity?.message}
                    disable={isShow}
                    isNumberWithCommas
                  />
                  <Input
                    name={`details.${index}.purchase_price`}
                    control={control}
                    placeholder={t("item.buy-price")}
                    error={errors.details?.[index]?.purchase_price?.message}
                    isNumberWithCommas
                    disable={isShow}
                  />
                  <Input
                    name={`details.${index}.selling_price`}
                    control={control}
                    placeholder={t("hair.sell-price")}
                    error={errors.details?.[index]?.selling_price?.message}
                    isNumberWithCommas
                    disable={isShow}
                  />
                  {index >= confirmedRows && index > 0 && (
                    <div className="flex items-end">
                      <SecondaryButton
                        type="button"
                        text={t("bills.remove")}
                        onClick={() => removeDetailRow(index)}
                        disabled={isShow}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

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
