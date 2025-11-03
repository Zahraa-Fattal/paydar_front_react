import SlotList from "./slotsSections";
import { useGeneralBookingQueries } from "@/apis/booking/general-booking/query";
import Calender from "@/components/shared/calender";
import moment from "moment";
import { useTranslation } from "react-i18next";

const CalenderWIthSlot = ({
  isSelected,
  setIsSelected,
  technician_id,
  booing_id,
  selectDate,
  setSelectedDate,
}) => {
  const { t } = useTranslation();

  const { data: AvailableSlot, isLoading: isLoadingAvailableSlot } =
    useGeneralBookingQueries.GetAvailableSlot({
      date: String(selectDate)?.replaceAll("/", "-"),
      technician_id: technician_id,
      booing_id,
    });

  return (
    <div className="flex gap-8">
      <div className="w-[320px] relative">
        {!technician_id && (
          <div className="absolute top-0 w-full h-full left-0 backdrop-blur-[15px] rounded-[10px] flex items-center justify-center bg-primary">
            <p className="text-white font-normal">{t("booking.select_tech")}</p>
          </div>
        )}
        <Calender
          minDate={new Date(Date.now())}
          value={selectDate}
          onChange={date => setSelectedDate(date)}
          disabled={!technician_id}
        />
      </div>

      <SlotList
        isLoading={isLoadingAvailableSlot}
        isSelected={isSelected}
        setIsSelected={setIsSelected}
        data={AvailableSlot?.data?.data}
      />
    </div>
  );
};
export default CalenderWIthSlot;
