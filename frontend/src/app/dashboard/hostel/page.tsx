"use client";

import { useEffect, useState, useMemo } from "react";
import { useFormik } from "formik";
import {
  Modal,
  Table,
  Input as AntInput,
  Select as AntSelect,
  Button as AntButton,
  Tag,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { hostelService } from "@/services/hostel.service";
import { HostelType, HostelRoom } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FField, FormikModal } from "@/components/forms";
import {
  hostelSchema, hostelInitialValues,
  hostelRoomSchema, hostelRoomInitialValues,
} from "@/schemas";
import {
  Building2, BedDouble, Users, Plus, Search,
  Trash2, Eye, Pencil, MapPin, Phone, Mail, X,
} from "lucide-react";
import { toast } from "sonner";

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const HOSTEL_TYPE_OPTIONS = [
  { value: "boys", label: "Boys" },
  { value: "girls", label: "Girls" },
];

const ROOM_TYPE_OPTIONS = [
  { value: "single", label: "Single" },
  { value: "double", label: "Double" },
  { value: "triple", label: "Triple" },
  { value: "dormitory", label: "Dormitory" },
];

const hostelTypeColors: Record<string, string> = {
  boys: "blue",
  girls: "magenta",
};

const roomTypeColors: Record<string, string> = {
  single: "purple",
  double: "geekblue",
  triple: "blue",
  dormitory: "magenta",
};

export default function HostelPage() {
  // Hostels state
  const [hostels, setHostels] = useState<HostelType[]>([]);
  const [hostelsLoading, setHostelsLoading] = useState(true);
  const [hostelSearch, setHostelSearch] = useState("");
  const [hostelTypeFilter, setHostelTypeFilter] = useState<string | undefined>(undefined);
  const [hostelPage, setHostelPage] = useState(1);
  const [hostelTotal, setHostelTotal] = useState(0);

  // Hostel dialog
  const [hostelDialogOpen, setHostelDialogOpen] = useState(false);
  const [editingHostel, setEditingHostel] = useState<HostelType | null>(null);

  // View hostel
  const [viewHostel, setViewHostel] = useState<HostelType | null>(null);

  // Rooms state
  const [rooms, setRooms] = useState<HostelRoom[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [selectedHostelId, setSelectedHostelId] = useState<string | undefined>(undefined);
  const [roomPage, setRoomPage] = useState(1);
  const [roomTotal, setRoomTotal] = useState(0);

  // Room dialog
  const [roomDialogOpen, setRoomDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<HostelRoom | null>(null);

  // Facility chip input
  const [facilityInput, setFacilityInput] = useState("");

  const hostelOptions = useMemo(
    () => hostels.map((h) => ({ value: h._id, label: `${h.name} (${h.type})` })),
    [hostels]
  );

  // Hostel formik
  const hostelFormik = useFormik({
    initialValues: hostelInitialValues,
    validationSchema: hostelSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload: any = {
          name: values.name,
          type: values.type,
          address: values.address || undefined,
          facilities: values.facilities && values.facilities.length > 0 ? values.facilities : undefined,
        };
        if (values.warden?.firstName || values.warden?.lastName || values.warden?.email) {
          payload.warden = {
            firstName: values.warden.firstName,
            lastName: values.warden.lastName,
            email: values.warden.email,
            phone: values.warden.phone || undefined,
          };
        }
        if (editingHostel) {
          await hostelService.updateHostel(editingHostel._id, payload);
          toast.success("Hostel updated successfully");
        } else {
          await hostelService.createHostel(payload);
          toast.success("Hostel created successfully");
        }
        setHostelDialogOpen(false);
        setEditingHostel(null);
        resetForm({ values: hostelInitialValues });
        fetchHostels();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Room formik
  const roomFormik = useFormik({
    initialValues: hostelRoomInitialValues,
    validationSchema: hostelRoomSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const payload = {
          hostel: values.hostel,
          roomNumber: values.roomNumber,
          floor: Number(values.floor),
          type: values.type,
          capacity: Number(values.capacity),
          rentPerMonth: Number(values.rentPerMonth),
          isAvailable: values.isAvailable,
        };
        if (editingRoom) {
          await hostelService.updateRoom(editingRoom._id, payload);
          toast.success("Room updated successfully");
        } else {
          await hostelService.createRoom(payload);
          toast.success("Room created successfully");
        }
        setRoomDialogOpen(false);
        setEditingRoom(null);
        resetForm({ values: hostelRoomInitialValues });
        fetchRooms();
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Operation failed");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchHostels = async () => {
    try {
      setHostelsLoading(true);
      const res = await hostelService.getHostels({
        search: hostelSearch || undefined,
        type: hostelTypeFilter || undefined,
        page: hostelPage,
        limit: 10,
      });
      setHostels(res.data || []);
      setHostelTotal(res.total || 0);
    } catch {
      toast.error("Failed to fetch hostels");
    } finally {
      setHostelsLoading(false);
    }
  };

  const fetchRooms = async () => {
    if (!selectedHostelId) {
      setRooms([]);
      return;
    }
    try {
      setRoomsLoading(true);
      const res = await hostelService.getRooms(selectedHostelId, {
        page: roomPage,
        limit: 10,
      });
      setRooms(res.data || []);
      setRoomTotal(res.total || 0);
    } catch {
      toast.error("Failed to fetch rooms");
    } finally {
      setRoomsLoading(false);
    }
  };

  useEffect(() => {
    fetchHostels();
  }, [hostelSearch, hostelTypeFilter, hostelPage]);

  useEffect(() => {
    fetchRooms();
  }, [selectedHostelId, roomPage]);

  // ----- Hostel handlers -----
  const openCreateHostel = () => {
    setEditingHostel(null);
    hostelFormik.resetForm({ values: hostelInitialValues });
    setHostelDialogOpen(true);
  };

  const handleEditHostel = (hostel: HostelType) => {
    setEditingHostel(hostel);
    hostelFormik.resetForm({
      values: {
        name: hostel.name,
        type: hostel.type,
        address: hostel.address || "",
        facilities: hostel.facilities || [],
        warden: {
          firstName: hostel.warden?.firstName || "",
          lastName: hostel.warden?.lastName || "",
          email: hostel.warden?.email || "",
          phone: hostel.warden?.phone || "",
        },
      },
    });
    setHostelDialogOpen(true);
  };

  const handleDeleteHostel = (id: string) => {
    Modal.confirm({
      title: "Delete this hostel?",
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await hostelService.deleteHostel(id);
          toast.success("Hostel deleted successfully");
          fetchHostels();
        } catch {
          toast.error("Failed to delete hostel");
        }
      },
    });
  };

  // ----- Room handlers -----
  const openCreateRoom = () => {
    setEditingRoom(null);
    roomFormik.resetForm({
      values: { ...hostelRoomInitialValues, hostel: selectedHostelId || "" },
    });
    setRoomDialogOpen(true);
  };

  const handleEditRoom = (room: HostelRoom) => {
    setEditingRoom(room);
    roomFormik.resetForm({
      values: {
        hostel: room.hostel._id,
        roomNumber: room.roomNumber,
        floor: room.floor,
        type: room.type,
        capacity: room.capacity,
        rentPerMonth: room.rentPerMonth,
        isAvailable: room.isAvailable,
      },
    });
    setRoomDialogOpen(true);
  };

  const handleDeleteRoom = (id: string) => {
    Modal.confirm({
      title: "Delete this room?",
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await hostelService.deleteRoom(id);
          toast.success("Room deleted successfully");
          fetchRooms();
        } catch {
          toast.error("Failed to delete room");
        }
      },
    });
  };

  // ----- Facility chip -----
  const addFacility = () => {
    const trimmed = facilityInput.trim();
    if (!trimmed) return;
    const existing = hostelFormik.values.facilities || [];
    if (existing.includes(trimmed)) {
      setFacilityInput("");
      return;
    }
    hostelFormik.setFieldValue("facilities", [...existing, trimmed]);
    setFacilityInput("");
  };

  const removeFacility = (index: number) => {
    const existing = hostelFormik.values.facilities || [];
    hostelFormik.setFieldValue(
      "facilities",
      existing.filter((_, i) => i !== index)
    );
  };

  // ----- Columns -----
  const hostelColumns: ColumnsType<HostelType> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (v: string) => <span className="font-medium">{v}</span>,
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (t: string) => (
        <Tag color={hostelTypeColors[t] || "default"} className="capitalize">{t}</Tag>
      ),
    },
    {
      title: "Warden",
      key: "warden",
      render: (_, h) =>
        h.warden ? (
          <span>{h.warden.firstName} {h.warden.lastName}</span>
        ) : (
          <span className="text-gray-400">Not assigned</span>
        ),
    },
    {
      title: "Total Rooms",
      dataIndex: "totalRooms",
      key: "totalRooms",
      render: (v: number) => <span className="font-semibold text-violet-700">{v}</span>,
    },
    {
      title: "Facilities",
      key: "facilities",
      render: (_, h) =>
        h.facilities && h.facilities.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {h.facilities.slice(0, 3).map((f, i) => (
              <Tag key={i}>{f}</Tag>
            ))}
            {h.facilities.length > 3 && <Tag color="default">+{h.facilities.length - 3}</Tag>}
          </div>
        ) : (
          <span className="text-gray-400">-</span>
        ),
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
      render: (_, h) => (
        <div className="flex justify-end gap-1">
          <AntButton
            type="text"
            size="small"
            icon={<Eye className="h-4 w-4" />}
            onClick={() => setViewHostel(h)}
          />
          <AntButton
            type="text"
            size="small"
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => handleEditHostel(h)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDeleteHostel(h._id)}
          />
        </div>
      ),
    },
  ];

  const roomColumns: ColumnsType<HostelRoom> = [
    {
      title: "Room",
      dataIndex: "roomNumber",
      key: "roomNumber",
      render: (v: string) => <span className="font-semibold text-violet-700">{v}</span>,
    },
    {
      title: "Floor",
      dataIndex: "floor",
      key: "floor",
      render: (v: number) => `Floor ${v}`,
    },
    {
      title: "Type",
      dataIndex: "type",
      key: "type",
      render: (t: string) => (
        <Tag color={roomTypeColors[t] || "default"} className="capitalize">{t}</Tag>
      ),
    },
    {
      title: "Capacity",
      dataIndex: "capacity",
      key: "capacity",
    },
    {
      title: "Occupants",
      key: "occupants",
      render: (_, r) => (
        <div className="flex items-center gap-1">
          <Users className="h-3.5 w-3.5 text-gray-400" />
          <span className={r.occupants.length >= r.capacity ? "text-red-600 font-medium" : "text-gray-700"}>
            {r.occupants.length}/{r.capacity}
          </span>
        </div>
      ),
    },
    {
      title: "Rent",
      dataIndex: "rentPerMonth",
      key: "rentPerMonth",
      render: (v: number) => <span className="font-medium">{formatINR(v)}</span>,
    },
    {
      title: "Available",
      dataIndex: "isAvailable",
      key: "isAvailable",
      render: (v: boolean) => (
        <Tag color={v ? "green" : "red"}>{v ? "Available" : "Occupied"}</Tag>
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
            icon={<Pencil className="h-4 w-4" />}
            onClick={() => handleEditRoom(r)}
          />
          <AntButton
            type="text"
            size="small"
            danger
            icon={<Trash2 className="h-4 w-4" />}
            onClick={() => handleDeleteRoom(r._id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Building2 className="h-7 w-7 text-violet-600" />
            Hostel Management
          </h1>
          <p className="text-gray-500">Manage hostels and room allocations</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="border-violet-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Hostels</CardTitle>
            <Building2 className="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-violet-700">{hostelTotal}</p>
          </CardContent>
        </Card>
        <Card className="border-violet-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Rooms</CardTitle>
            <BedDouble className="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-violet-700">
              {hostels.reduce((sum, h) => sum + h.totalRooms, 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="border-violet-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Active Hostels</CardTitle>
            <Users className="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-violet-700">
              {hostels.filter((h) => h.isActive).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="hostels" className="space-y-4">
        <TabsList>
          <TabsTrigger value="hostels">
            <Building2 className="h-4 w-4 mr-1" /> Hostels
          </TabsTrigger>
          <TabsTrigger value="rooms">
            <BedDouble className="h-4 w-4 mr-1" /> Rooms
          </TabsTrigger>
        </TabsList>

        {/* HOSTELS TAB */}
        <TabsContent value="hostels">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 z-10" />
                    <AntInput
                      placeholder="Search hostels..."
                      value={hostelSearch}
                      onChange={(e) => { setHostelSearch(e.target.value); setHostelPage(1); }}
                      className="pl-9"
                      allowClear
                    />
                  </div>
                  <AntSelect
                    value={hostelTypeFilter}
                    onChange={(v) => { setHostelTypeFilter(v); setHostelPage(1); }}
                    placeholder="All Types"
                    allowClear
                    style={{ width: 150 }}
                    options={HOSTEL_TYPE_OPTIONS}
                  />
                </div>
                <AntButton type="primary" icon={<Plus className="h-4 w-4" />} onClick={openCreateHostel}>
                  Add Hostel
                </AntButton>
              </div>
            </CardHeader>
            <CardContent>
              <Table<HostelType>
                rowKey="_id"
                columns={hostelColumns}
                dataSource={hostels}
                loading={hostelsLoading}
                pagination={{
                  current: hostelPage,
                  total: hostelTotal,
                  pageSize: 10,
                  showSizeChanger: false,
                  onChange: (p) => setHostelPage(p),
                }}
                locale={{
                  emptyText: (
                    <div className="py-8 text-gray-500">
                      <Building2 className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                      <p className="font-medium">No hostels found</p>
                    </div>
                  ),
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ROOMS TAB */}
        <TabsContent value="rooms">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <AntSelect
                  value={selectedHostelId}
                  onChange={(v) => { setSelectedHostelId(v); setRoomPage(1); }}
                  placeholder="Select a hostel"
                  showSearch
                  optionFilterProp="label"
                  style={{ width: 280 }}
                  options={hostelOptions}
                />
                <AntButton
                  type="primary"
                  icon={<Plus className="h-4 w-4" />}
                  onClick={openCreateRoom}
                  disabled={!selectedHostelId}
                >
                  Add Room
                </AntButton>
              </div>
            </CardHeader>
            <CardContent>
              {!selectedHostelId ? (
                <div className="text-center py-16 text-gray-500">
                  <BedDouble className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="font-medium text-lg">Select a hostel</p>
                  <p className="text-sm">Choose a hostel from the dropdown above to view its rooms</p>
                </div>
              ) : (
                <Table<HostelRoom>
                  rowKey="_id"
                  columns={roomColumns}
                  dataSource={rooms}
                  loading={roomsLoading}
                  pagination={{
                    current: roomPage,
                    total: roomTotal,
                    pageSize: 10,
                    showSizeChanger: false,
                    onChange: (p) => setRoomPage(p),
                  }}
                  locale={{
                    emptyText: (
                      <div className="py-8 text-gray-500">
                        <BedDouble className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                        <p className="font-medium">No rooms found</p>
                      </div>
                    ),
                  }}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* HOSTEL CREATE/EDIT MODAL */}
      <FormikModal
        open={hostelDialogOpen}
        onCancel={() => {
          setHostelDialogOpen(false);
          setEditingHostel(null);
          hostelFormik.resetForm({ values: hostelInitialValues });
        }}
        title={editingHostel ? "Edit Hostel" : "Add New Hostel"}
        width={640}
        formik={hostelFormik}
        okText={editingHostel ? "Update Hostel" : "Create Hostel"}
      >
        <FField name="name" label="Hostel Name" required placeholder="e.g. Vivekananda Boys Hostel" />

        <div className="grid grid-cols-2 gap-x-4">
          <FField
            name="type"
            label="Type"
            required
            as="select"
            options={HOSTEL_TYPE_OPTIONS}
          />
          <FField name="address" label="Address" placeholder="Campus Block A" />
        </div>

        {/* Facilities chip input */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1.5">Facilities</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {(hostelFormik.values.facilities || []).map((facility, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1 bg-violet-100 text-violet-800 text-xs font-medium px-2.5 py-1 rounded-full"
              >
                {facility}
                <button
                  type="button"
                  onClick={() => removeFacility(index)}
                  className="hover:text-violet-950"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <AntInput
              value={facilityInput}
              onChange={(e) => setFacilityInput(e.target.value)}
              onPressEnter={(e) => {
                e.preventDefault();
                addFacility();
              }}
              placeholder="Type facility and press Enter"
            />
            <AntButton onClick={addFacility}>Add</AntButton>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Press Enter or click Add to add facilities.
          </p>
        </div>

        <Separator className="my-4" />

        <p className="text-sm font-semibold text-violet-700 mb-3">Warden Details (Optional)</p>
        <div className="grid grid-cols-2 gap-x-4">
          <FField name="warden.firstName" label="First Name" placeholder="First name" />
          <FField name="warden.lastName" label="Last Name" placeholder="Last name" />
          <FField name="warden.email" label="Email" as="email" placeholder="warden@college.edu" />
          <FField name="warden.phone" label="Phone" placeholder="+91 9876543210" />
        </div>
      </FormikModal>

      {/* VIEW HOSTEL MODAL */}
      <Modal
        open={!!viewHostel}
        onCancel={() => setViewHostel(null)}
        footer={null}
        title="Hostel Details"
        width={520}
      >
        {viewHostel && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">{viewHostel.name}</h3>
              <Tag color={hostelTypeColors[viewHostel.type] || "default"} className="capitalize">
                {viewHostel.type}
              </Tag>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Total Rooms</p>
                <p className="text-sm font-semibold text-violet-700 flex items-center gap-1">
                  <BedDouble className="h-4 w-4" />
                  {viewHostel.totalRooms}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Status</p>
                <Tag color={viewHostel.isActive ? "green" : "default"}>
                  {viewHostel.isActive ? "Active" : "Inactive"}
                </Tag>
              </div>
              {viewHostel.address && (
                <div className="col-span-2">
                  <p className="text-xs text-gray-500 mb-1">Address</p>
                  <p className="text-sm flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    {viewHostel.address}
                  </p>
                </div>
              )}
              <div className="col-span-2">
                <p className="text-xs text-gray-500 mb-1">Created</p>
                <p className="text-sm">
                  {new Date(viewHostel.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            {viewHostel.facilities && viewHostel.facilities.length > 0 && (
              <>
                <Separator />
                <div>
                  <p className="text-xs text-gray-500 mb-2">Facilities</p>
                  <div className="flex flex-wrap gap-2">
                    {viewHostel.facilities.map((f, i) => (
                      <Tag key={i} color="purple">{f}</Tag>
                    ))}
                  </div>
                </div>
              </>
            )}

            {viewHostel.warden && (
              <>
                <Separator />
                <div>
                  <p className="text-xs text-gray-500 mb-2">Warden Information</p>
                  <div className="bg-violet-50 rounded-lg p-3 space-y-2">
                    <p className="text-sm font-semibold text-gray-900">
                      {viewHostel.warden.firstName} {viewHostel.warden.lastName}
                    </p>
                    <p className="text-sm text-gray-600 flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-gray-400" />
                      {viewHostel.warden.email}
                    </p>
                    {viewHostel.warden.phone && (
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-gray-400" />
                        {viewHostel.warden.phone}
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* ROOM CREATE/EDIT MODAL */}
      <FormikModal
        open={roomDialogOpen}
        onCancel={() => {
          setRoomDialogOpen(false);
          setEditingRoom(null);
          roomFormik.resetForm({ values: hostelRoomInitialValues });
        }}
        title={editingRoom ? "Edit Room" : "Add New Room"}
        width={520}
        formik={roomFormik}
        okText={editingRoom ? "Update Room" : "Create Room"}
      >
        <FField
          name="hostel"
          label="Hostel"
          required
          as="select"
          options={hostelOptions}
          placeholder="Select hostel"
        />
        <div className="grid grid-cols-2 gap-x-4">
          <FField name="roomNumber" label="Room Number" required placeholder="e.g. A-101" />
          <FField name="floor" label="Floor" required as="number" min={0} />
          <FField
            name="type"
            label="Room Type"
            required
            as="select"
            options={ROOM_TYPE_OPTIONS}
          />
          <FField name="capacity" label="Capacity" required as="number" min={1} />
        </div>
        <FField name="rentPerMonth" label="Rent Per Month (INR)" required as="number" min={0} />
        <FField name="isAvailable" label="Room is available for allocation" as="switch" />
      </FormikModal>
    </div>
  );
}
