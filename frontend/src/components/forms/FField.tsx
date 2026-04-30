"use client";

import { ReactNode } from "react";
import { useFormikContext, getIn } from "formik";
import { Form, Input, InputNumber, Select, DatePicker, Switch } from "antd";
import dayjs from "dayjs";

export type FFieldOption = {
  value: string | number;
  label: string;
  description?: string;
};

export type FFieldProps = {
  name: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  as?:
    | "input"
    | "password"
    | "email"
    | "number"
    | "textarea"
    | "select"
    | "date"
    | "switch";
  options?: FFieldOption[];
  rows?: number;
  min?: number;
  max?: number;
  step?: number;
  prefix?: ReactNode;
  suffix?: ReactNode;
  disabled?: boolean;
  className?: string;
  allowClear?: boolean;
  showSearch?: boolean;
  mode?: "multiple" | "tags";
  help?: ReactNode;
  extra?: ReactNode;
  picker?: "date" | "month" | "year";
  format?: string;
};

export function FField(props: FFieldProps) {
  const {
    name,
    label,
    required,
    placeholder,
    as = "input",
    options = [],
    rows = 3,
    min,
    max,
    step,
    prefix,
    suffix,
    disabled,
    className,
    allowClear = true,
    showSearch = true,
    mode,
    help,
    extra,
    picker = "date",
    format = "DD-MM-YYYY",
  } = props;

  const formik = useFormikContext<any>();
  if (!formik) {
    throw new Error("FField must be used inside a Formik form");
  }

  const value = getIn(formik.values, name);
  const error = getIn(formik.errors, name);
  const touched = getIn(formik.touched, name);
  const showError = !!(touched && error);

  const handleBlur = () => formik.setFieldTouched(name, true);

  const setVal = (v: any) => formik.setFieldValue(name, v);

  let control: ReactNode = null;

  switch (as) {
    case "password":
      control = (
        <Input.Password
          value={value ?? ""}
          onChange={(e) => setVal(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          prefix={prefix}
          size="large"
        />
      );
      break;

    case "email":
      control = (
        <Input
          type="email"
          value={value ?? ""}
          onChange={(e) => setVal(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          prefix={prefix}
          suffix={suffix}
          size="large"
        />
      );
      break;

    case "number":
      control = (
        <InputNumber
          value={value ?? null}
          onChange={(v) => setVal(v ?? undefined)}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          size="large"
          style={{ width: "100%" }}
        />
      );
      break;

    case "textarea":
      control = (
        <Input.TextArea
          value={value ?? ""}
          onChange={(e) => setVal(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          autoSize={{ minRows: rows, maxRows: rows + 6 }}
        />
      );
      break;

    case "select":
      control = (
        <Select
          value={value === "" || value == null ? undefined : value}
          onChange={(v) => setVal(v ?? "")}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          allowClear={allowClear}
          showSearch={showSearch}
          mode={mode}
          optionFilterProp="label"
          size="large"
          options={options.map((o) => ({
            value: o.value,
            label: o.label,
          }))}
        />
      );
      break;

    case "date":
      control = (
        <DatePicker
          value={value ? dayjs(value) : null}
          onChange={(d) => setVal(d ? d.toISOString() : "")}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          allowClear={allowClear}
          size="large"
          picker={picker}
          format={format}
          style={{ width: "100%" }}
        />
      );
      break;

    case "switch":
      control = (
        <Switch
          checked={!!value}
          onChange={(v) => setVal(v)}
          disabled={disabled}
        />
      );
      break;

    default:
      control = (
        <Input
          value={value ?? ""}
          onChange={(e) => setVal(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          prefix={prefix}
          suffix={suffix}
          size="large"
        />
      );
  }

  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={showError ? "error" : undefined}
      help={showError ? String(error) : help}
      extra={extra}
      className={className}
    >
      {control}
    </Form.Item>
  );
}

export default FField;
