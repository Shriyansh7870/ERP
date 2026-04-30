"use client";

import { ReactNode } from "react";
import { Modal, Form } from "antd";
import { FormikContextType, FormikProvider } from "formik";

export type FormikModalProps<T> = {
  open: boolean;
  onCancel: () => void;
  title: ReactNode;
  width?: number | string;
  okText?: ReactNode;
  cancelText?: ReactNode;
  formik: FormikContextType<T>;
  children: ReactNode;
  destroyOnHidden?: boolean;
  centered?: boolean;
  afterClose?: () => void;
};

export function FormikModal<T>({
  open,
  onCancel,
  title,
  width = 720,
  okText = "Save",
  cancelText = "Cancel",
  formik,
  children,
  destroyOnHidden = true,
  centered = false,
  afterClose,
}: FormikModalProps<T>) {
  return (
    <Modal
      open={open}
      title={title}
      width={width}
      onCancel={() => {
        onCancel();
      }}
      onOk={() => formik.submitForm()}
      okText={okText}
      cancelText={cancelText}
      confirmLoading={formik.isSubmitting}
      destroyOnHidden={destroyOnHidden}
      centered={centered}
      afterClose={afterClose}
      maskClosable={false}
    >
      <FormikProvider value={formik}>
        <Form layout="vertical" component="div">
          {children}
        </Form>
      </FormikProvider>
    </Modal>
  );
}

export default FormikModal;
