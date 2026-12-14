import SelectField from "@/modules/core/components/SelectField"

function cityHint({ stateId, loadingCities }) {
  if (!stateId) return "Selecione o estado primeiro"
  if (loadingCities) return "Carregando cidades..."
  return undefined
}

export default function StateCityFields({ form, address, required = false, disabled = false }) {
  const {
    register,
    setValue,
    formState: { errors },
  } = form
  const mark = required ? " *" : ""

  return (
    <>
      <SelectField
        label={`Estado${mark}`}
        options={address.states}
        disabled={disabled}
        error={errors.state_id?.message}
        registration={register("state_id", { onChange: () => setValue("city_id", "") })}
      />
      <SelectField
        label={`Cidade${mark}`}
        options={address.cities}
        disabled={disabled || !address.stateId || address.loadingCities}
        disabledHint={disabled ? undefined : cityHint(address)}
        error={errors.city_id?.message}
        registration={register("city_id")}
      />
    </>
  )
}
