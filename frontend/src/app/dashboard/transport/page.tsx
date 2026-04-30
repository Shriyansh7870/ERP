"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik, FormikProvider, FieldArray } from "formik";
import {
  Modal,
  Table,
  Input as AntInput,
  Select as AntSelect,
  Button as AntButton,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { transportService } from "@/services/transport.service";
import { TransportRoute, TransportAllocation } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FField, FormikModal } from "@/components/forms";
import {
  transportRouteSchema, transportRouteInitialValues,
  transportAllocationSchema, transportAllocationInitialValues,
} from "@/schemas";
import {
  Bus, MapPin, Route, Plus, Search, Trash2, Eye, Phone,
  User, Pencil, Clock, Users,
} from "lucide-react";
import { toast } from "sonner";

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

const VEHICLE_TYPE_OPTIONS = [
  { value: "bus", label: "Bus" },
  { value: "van", label: "Van" },
  { value: "mini_bus", label: "Mini Bus" },
];

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const vehicleTypeColors: Record<string, string> = {
  bus: "green",
  van: "blue",
  mini_bus: "gold",
};

const vehicleTypeLabels: Record<string, string> = {
  bus: "Bus",
  van: "Van",
  mini_bus: "Mini Bus",
};

export default function TransportPage() {
  // Routes state
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [routeSearch, setRouteSearch] = useState("");
  const [routeStatusFilter, setRouteStatusFilter] = useState<string | undefined>(undefined);
  const [routePage, setRoutePage] = useState(1);
  const [routeTotal, setRouteTotal] = useState(0);

  // Allocations state
  const [allocations, setAllocations] = useState<TransportAllocation[]>([]);
  const [allocationsLoading, setAllocationsLoading] = useState(true);
  const [allocationPage, setAllocationPage] = useState(1);
  const [allocationTotal, setAllocationTotal] = useState(0);

  // Dialogs
  const [routeDialog, setRouteDialog] = useState(false);
  const [editingRoute, setEditingRoute] = useState<TransportRoute | null>(null);
  const [viewingRoute, setViewingRoute] = useState<TransportRoute | null>(null);
  const [allocationDialog, setAllocationDialog] = useState(false);

  const activeRouteOptions = useMemo(
    () =>
      routes
        .filter((r) => r.isActive)
        .map((r) => ({ value: r._id, label: `${r.routeNumber} - ${r.routeName}` })),
    [routes]
  );

  // Route formik
  const routeFormik = useFormik({
    initialValues: transportRouteInitialValues,
    validationSchema: transportRouteSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload = {
          routeName: values.routeName,
          routeNumber: values.routeNumber,
          fare: Number(values.fare) || 0,
          isActive: values.isActive,
          vehicle: {
            number: values.vehicle.number,
            type: values.vehicle.type,
            capacity: Number(values.vehicle.capacity) || 0,
            driverName: values.vehicle.driverName,
            driverPhone: values.vehicle.driverPhone,
          },
          stops: values.stops.map((s, i) => ({
            name: s.name,
            time: s.time,
            order: Number(s.order) || i + 1,
          })),
        };
        if (editingRoute) {
          await transportService.updateRoute(editingRoute._id, payload);
          toast.success("Route updated successfully");
        } else {
          await transportService.createRoute(payload);
          toast.success("Route created successfully");
        }
        setRouteDialog(false);
        setEditingRoute(null);
        resetForm({ values: transportRouteInitialValues });
        fetchRoutes();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to save route");
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Allocation formik
  const allocationFormik = useFormik({
    initialValues: transportAllocationInitialValues,
    validationSchema: transportAllocationSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        await transportService.allocateStudent(values);
        toast.success("Student allocated to route");
        setAllocationDialog(false);
        resetForm({ values: transportAllocationInitialValues });
        fetchAllocations();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Failed to allocate student");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchRoutes = async () => {
    try {
      setRoutesLoading(true);
      const res = await transportService.getRoutes({
        page: routePage,
        limit: 10,
        search: routeSearch || undefined,
        isActive: routeStatusFilter === undefined ? undefined : routeStatusFilter === "active",
      });
      setRoutes(res.data || []);
      setRouteTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch routes");
    } finally {
      setRoutesLoading(false);
    }
  };

  const fetchAllocations = async () => {
    try {
      setAllocationsLoading(true);
      const res = await transportService.getAllocations({
        page: allocationPage,
        limit: 10,
      });
      setAllocations(res.data || []);
      setAllocationTotal(res.pagination?.total || 0);
    } catch {
      toast.error("Failed to fetch allocations");
    } finally {
      setAllocationsLoading(false);
    }
  };

  useEffect(() => { fetchRoutes(); }, [routePage, routeSearch, routeStatusFilter]);
  useEffect(() => { fetchAllocations(); }, [allocationPage]);

  const openCreateRoute = () => {
    setEditingRoute(null);
    routeFormik.resetForm({ values: transportRouteInitialValues });
    setRouteDialog(true);
  };

  const openEditRoute = (route: TransportRoute) => {
    setEditingRoute(route);
    routeFormik.resetForm({
      values: {
        routeName: route.routeName,
        routeNumber: route.routeNumber,
        fare: route.fare,
        isActive: route.isActive,
        vehicle: {
          number: route.vehicle.number,
          type: route.vehicle.type,
          capacity: route.vehicle.capacity,
          driverName: route.vehicle.driverName,
          driverPhone: route.vehicle.driverPhone,
        },
        stops: [...route.stops]
          .sort((a, b) => a.order - b.order)
          .map((s) => ({ name: s.name, time: s.time, order: s.order })),
      },
    });
    setRouteDialog(true);
  };

  const handleDeleteRoute = (id: string) => {
    Modal.confirm({
      title: "Delete this route?",
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await transportService.deleteRoute(id);
          toast.success("Route deleted successfully");
          fetchRoutes();
        } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to delete route");
        }
      },
    });
  };

  const openCreateAllocation = () => {
    allocationFormik.resetForm({ values: transportAllocationInitialValues });
    setAllocationDialog(true);
  };

  const handleDeleteAllocation = (id: string) => {
    Modal.confirm({
      title: "Remove this allocation?",
      okText: "Remove",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await transportService.deleteAllocation(id);
          toast.success("Allocation removed");
          fetchAllocations();
        } catch (error: any) {
          toast.error(error.response?.data?.message || "Failed to remove allocation");
        }
      },
    });
  };

  // Columns
  const routeColumns: ColumnsType<TransportRoute> = [
    {
      title: "Route No.",
      dataIndex: "routeNumber",
      key: "routeNumber",
      render: (v: string) => (
        <span className="inline-flex items-center justify-center h-7 px-2.5 rounded-lg bg-emerald-50 text-sm font-bold text-emerald-700">
          {v}
        </span>
      ),
    },
    {
      title: "Route Name",
      dataIndex: "routeName",
      key: "routeName",
      render: (v: string) => <span className="font-medium text-gray-900">{v}</span>,
    },
    {
      title: "Vehicle",
      key: "vehicle",
      render: (_, r) => (
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-gray-800">{r.vehicle.number}</span>
          <Tag color={vehicleTypeColors[r.vehicle.type] || "default"} className="w-fit">
            {vehicleTypeLabels[r.vehicle.type] || r.vehicle.type}
          </Tag>
        </div>
      ),
    },
    {
      title: "Driver",
      key: "driver",
      render: (_, r) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-sm text-gray-800">{r.vehicle.driverName}</span>
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <Phone className="h-3 w-3" /> {r.vehicle.driverPhone}
          </span>
        </div>
      ),
    },
    {
      title: "Stops",
      key: "stops",
      render: (_, r) => (
        <span className="inline-flex items-center gap-1 text-sm text-gray-700">
          <MapPin className="h-3.5 w-3.5 text-emerald-500" />
          {r.stops?.length || 0}
        </span>
      ),
    },
    {
      title: "Fare",
      dataIndex: "fare",
      key: "fare",
      render: (v: number) => <span className="text-sm font-semibold text-gray-800">{formatINR(v)}</span>,
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (v: boolean) => (
        <Tag color={v ? "green" : "default"}>{v ? "Active" : "Inactive"}</Tag>
      ),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, r) => (
        <div className="flex justify-end gap-1">
          <AntButton
            type="text"
            size="small"
            icon={<Eye className="h-4 w-4" />}
            onClick={() => setViewingRoute(r)}
          />
          <AntButton
            type="text"
            size="small"
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => openEditRoute(r)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDeleteRoute(r._id)}
          />
        </div>
      ),
    },
  ];

  const allocationColumns: ColumnsType<TransportAllocation> = [
    {
      title: "Student",
      key: "student",
      render: (_, a) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full text-white text-xs font-semibold bg-gradient-to-br from-emerald-500 to-teal-600">
            {a.student?.user?.firstName?.[0] || ""}
            {a.student?.user?.lastName?.[0] || ""}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              {a.student?.user?.firstName} {a.student?.user?.lastName}
            </p>
            <span className="text-[11px] text-gray-500">{a.student?.enrollmentNumber}</span>
          </div>
        </div>
      ),
    },
    {
      title: "Route",
      key: "route",
      render: (_, a) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-gray-800">{a.route?.routeName}</span>
          <span className="text-[11px] text-gray-500">#{a.route?.routeNumber}</span>
        </div>
      ),
    },
    {
      title: "Pickup",
      dataIndex: "pickupStop",
      key: "pickupStop",
      render: (v: string) => (
        <span className="flex items-center gap-1.5 text-sm text-gray-700">
          <MapPin className="h-3.5 w-3.5 text-green-500" />
          {v}
        </span>
      ),
    },
    {
      title: "Drop",
      dataIndex: "dropStop",
      key: "dropStop",
      render: (v: string) => (
        <span className="flex items-center gap-1.5 text-sm text-gray-700">
          <MapPin className="h-3.5 w-3.5 text-red-500" />
          {v}
        </span>
      ),
    },
    {
      title: "Year",
      dataIndex: "academicYear",
      key: "academicYear",
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (v: boolean) => (
        <Tag color={v ? "green" : "default"}>{v ? "Active" : "Inactive"}</Tag>
      ),
    },
    {
      title: "",
      key: "actions",
      align: "right",
      render: (_, a) => (
        <AntButton
          type="text"
          size="small"
          danger
          icon={<Trash2 className="h-4 w-4" />}
          onClick={() => handleDeleteAllocation(a._id)}
        />
      ),
    },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
            <Bus className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Transport Management</h1>
            <p className="text-sm text-gray-500">Manage routes, vehicles, and student allocations</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="routes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="routes" className="gap-1.5">
            <Route className="h-4 w-4" /> Routes
          </TabsTrigger>
          <TabsTrigger value="allocations" className="gap-1.5">
            <Users className="h-4 w-4" /> Allocations
          </TabsTrigger>
        </TabsList>

        {/* ROUTES TAB */}
        <TabsContent value="routes">
          <Card className="mb-5 border-0 shadow-sm">
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-1">
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
                    <AntInput
                      placeholder="Search routes..."
                      value={routeSearch}
                      onChange={(e) => { setRouteSearch(e.target.value); setRoutePage(1); }}
                      className="pl-9"
                      allowClear
                    />
                  </div>
                  <AntSelect
                    value={routeStatusFilter}
                    onChange={(v) => { setRouteStatusFilter(v); setRoutePage(1); }}
                    placeholder="All Status"
                    allowClear
                    style={{ width: 160 }}
                    options={STATUS_OPTIONS}
                  />
                </div>
                <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreateRoute}>
                  Add Route
                </AntButton>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <Table<TransportRoute>
                rowKey="_id"
                columns={routeColumns}
                dataSource={routes}
                loading={routesLoading}
                pagination={{
                  current: routePage,
                  total: routeTotal,
                  pageSize: 10,
                  showSizeChanger: false,
                  onChange: (p) => setRoutePage(p),
                }}
                locale={{
                  emptyText: (
                    <div className="py-8">
                      <Bus className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm font-medium text-gray-500">No routes found</p>
                    </div>
                  ),
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ALLOCATIONS TAB */}
        <TabsContent value="allocations">
          <Card className="mb-5 border-0 shadow-sm">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  <span className="font-medium text-gray-700">{allocationTotal}</span> student allocations
                </p>
                <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreateAllocation}>
                  Allocate Student
                </AntButton>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="pt-6">
              <Table<TransportAllocation>
                rowKey="_id"
                columns={allocationColumns}
                dataSource={allocations}
                loading={allocationsLoading}
                pagination={{
                  current: allocationPage,
                  total: allocationTotal,
                  pageSize: 10,
                  showSizeChanger: false,
                  onChange: (p) => setAllocationPage(p),
                }}
                locale={{
                  emptyText: (
                    <div className="py-8">
                      <Users className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm font-medium text-gray-500">No allocations found</p>
                    </div>
                  ),
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ROUTE CREATE/EDIT MODAL */}
      <FormikModal
        open={routeDialog}
        onCancel={() => {
          setRouteDialog(false);
          setEditingRoute(null);
          routeFormik.resetForm({ values: transportRouteInitialValues });
        }}
        title={editingRoute ? "Edit Route" : "Add New Route"}
        width={760}
        formik={routeFormik}
        okText={editingRoute ? "Update Route" : "Create Route"}
      >
        <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Route className="h-4 w-4 text-emerald-500" /> Route Information
        </p>
        <div className="grid grid-cols-2 gap-x-4">
          <FField name="routeName" label="Route Name" required placeholder="e.g. City Center - Campus" />
          <FField name="routeNumber" label="Route Number" required placeholder="e.g. R-01" />
          <FField name="fare" label="Fare (INR)" required as="number" min={0} />
          <FField name="isActive" label="Active" as="switch" />
        </div>

        <Separator className="my-4" />

        <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Bus className="h-4 w-4 text-emerald-500" /> Vehicle Details
        </p>
        <div className="grid grid-cols-2 gap-x-4">
          <FField name="vehicle.number" label="Vehicle Number" required placeholder="e.g. KA-01-AB-1234" />
          <FField
            name="vehicle.type"
            label="Vehicle Type"
            required
            as="select"
            options={VEHICLE_TYPE_OPTIONS}
          />
          <FField name="vehicle.capacity" label="Seating Capacity" required as="number" min={1} />
          <FField name="vehicle.driverName" label="Driver Name" required placeholder="Driver full name" />
          <FField name="vehicle.driverPhone" label="Driver Phone" required placeholder="e.g. 9876543210" />
        </div>

        <Separator className="my-4" />

        <FormikProvider value={routeFormik}>
          <FieldArray name="stops">
            {(arrayHelpers) => (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-500" /> Stops ({routeFormik.values.stops.length})
                  </p>
                  <AntButton
                    size="small"
                    icon={<Plus className="h-3 w-3" />}
                    onClick={() =>
                      arrayHelpers.push({
                        name: "",
                        time: "",
                        order: routeFormik.values.stops.length + 1,
                      })
                    }
                  >
                    Add Stop
                  </AntButton>
                </div>

                <div className="space-y-2">
                  {routeFormik.values.stops.map((_, idx) => (
                    <div key={idx} className="flex gap-2 items-center p-3 rounded-lg bg-gray-50 border border-gray-100">
                      <div className="flex items-center justify-center h-7 w-7 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold shrink-0">
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <AntInput
                          placeholder="Stop name"
                          value={routeFormik.values.stops[idx].name}
                          onChange={(e) => routeFormik.setFieldValue(`stops.${idx}.name`, e.target.value)}
                        />
                      </div>
                      <div style={{ width: 120 }}>
                        <AntInput
                          type="time"
                          value={routeFormik.values.stops[idx].time}
                          onChange={(e) => routeFormik.setFieldValue(`stops.${idx}.time`, e.target.value)}
                        />
                      </div>
                      <div style={{ width: 70 }}>
                        <AntInput
                          type="number"
                          placeholder="#"
                          value={routeFormik.values.stops[idx].order}
                          onChange={(e) => routeFormik.setFieldValue(`stops.${idx}.order`, Number(e.target.value))}
                          min={1}
                        />
                      </div>
                      {routeFormik.values.stops.length > 1 && (
                        <AntButton
                          type="text"
                          size="small"
                          danger
                          icon={<Trash2 className="h-3.5 w-3.5" />}
                          onClick={() => arrayHelpers.remove(idx)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </FieldArray>
        </FormikProvider>
      </FormikModal>

      {/* ROUTE DETAIL MODAL */}
      <Modal
        open={!!viewingRoute}
        onCancel={() => setViewingRoute(null)}
        footer={null}
        title="Route Details"
        width={560}
      >
        {viewingRoute && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-emerald-900">{viewingRoute.routeName}</h3>
                  <p className="text-sm text-emerald-700">Route #{viewingRoute.routeNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-emerald-800">{formatINR(viewingRoute.fare)}</p>
                  <Tag color={viewingRoute.isActive ? "green" : "default"}>
                    {viewingRoute.isActive ? "Active" : "Inactive"}
                  </Tag>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Bus className="h-4 w-4 text-emerald-500" /> Vehicle Information
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-gray-50 border">
                  <p className="text-[11px] text-gray-500 mb-0.5">Vehicle Number</p>
                  <p className="text-sm font-semibold text-gray-900">{viewingRoute.vehicle.number}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border">
                  <p className="text-[11px] text-gray-500 mb-0.5">Type</p>
                  <Tag color={vehicleTypeColors[viewingRoute.vehicle.type] || "default"}>
                    {vehicleTypeLabels[viewingRoute.vehicle.type] || viewingRoute.vehicle.type}
                  </Tag>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border">
                  <p className="text-[11px] text-gray-500 mb-0.5">Capacity</p>
                  <p className="text-sm font-semibold text-gray-900">{viewingRoute.vehicle.capacity} seats</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50 border">
                  <p className="text-[11px] text-gray-500 mb-0.5">Created</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(viewingRoute.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-500" /> Driver Information
              </p>
              <div className="flex items-center gap-4 p-4 rounded-lg bg-gray-50 border">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-semibold text-sm">
                  {viewingRoute.vehicle.driverName?.[0] || "D"}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{viewingRoute.vehicle.driverName}</p>
                  <p className="flex items-center gap-1.5 text-sm text-gray-600 mt-0.5">
                    <Phone className="h-3.5 w-3.5 text-emerald-500" />
                    {viewingRoute.vehicle.driverPhone}
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-emerald-500" /> Route Stops ({viewingRoute.stops?.length || 0})
              </p>
              <div className="space-y-0">
                {[...viewingRoute.stops]
                  .sort((a, b) => a.order - b.order)
                  .map((stop, idx, arr) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex items-center justify-center h-8 w-8 rounded-full border-2 text-xs font-bold ${
                            idx === 0
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : idx === arr.length - 1
                                ? "bg-red-500 border-red-500 text-white"
                                : "bg-white border-emerald-300 text-emerald-700"
                          }`}
                        >
                          {stop.order}
                        </div>
                        {idx < arr.length - 1 && <div className="w-0.5 h-6 bg-emerald-200" />}
                      </div>
                      <div className={`flex-1 flex items-center justify-between py-2 ${idx < arr.length - 1 ? "pb-5" : ""}`}>
                        <p className="text-sm font-medium text-gray-800">{stop.name}</p>
                        <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                          <Clock className="h-3 w-3" /> {stop.time}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ALLOCATION MODAL */}
      <FormikModal
        open={allocationDialog}
        onCancel={() => {
          setAllocationDialog(false);
          allocationFormik.resetForm({ values: transportAllocationInitialValues });
        }}
        title="Allocate Student to Route"
        width={520}
        formik={allocationFormik}
        okText="Allocate Student"
      >
        <FField name="student" label="Student ID" required placeholder="Student MongoDB ID" />
        <FField
          name="route"
          label="Route"
          required
          as="select"
          options={activeRouteOptions}
          placeholder="Select a route"
        />
        <div className="grid grid-cols-2 gap-x-4">
          <FField name="pickupStop" label="Pickup Stop" required placeholder="Stop name" />
          <FField name="dropStop" label="Drop Stop" required placeholder="Stop name" />
        </div>
        <FField name="academicYear" label="Academic Year" required placeholder="e.g. 2025-2026" />
      </FormikModal>
    </div>
  );
}
