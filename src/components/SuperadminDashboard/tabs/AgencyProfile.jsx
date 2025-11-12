import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  Input,
  Button,
  Card,
  Avatar,
  Divider,
  Spin,
  Typography,
  Pagination,
  Empty,
  Tag,
  Modal,
  Row,
  Col,
  Image,
} from "antd";
import {
  EyeOutlined,
  ArrowLeftOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  UserOutlined,
  CheckCircleTwoTone,
  CloseCircleTwoTone,
  SolutionOutlined,
  CalendarOutlined,
  IdcardOutlined,
  FileTextOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAgencyAllpprofile,
  fetchAgencyProfile,
  fetchStudentsByCreatedBy,
} from "../../../redux/agencyProfiles/AgencyProfileSlice";
import debounce from "lodash.debounce";

const { Title, Paragraph, Text } = Typography;

const renderFilePreview = (url) => {
  if (!url) return <span className="text-gray-500">Not uploaded</span>;
  if (url.match(/\.(jpeg|jpg|png|webp)$/i))
    return <Image src={url} alt="document" width={120} className="rounded shadow" />;
  if (url.match(/\.pdf$/i))
    return (
      <iframe
        src={url}
        title="PDF Preview"
        style={{
          width: "100%",
          minHeight: 200,
          border: "1px solid #eee",
          borderRadius: "6px",
          marginBottom: "8px",
        }}
      />
    );
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="underline text-blue-600">
      View Document
    </a>
  );
};

const AgencyProfile = () => {
  const dispatch = useDispatch();
  const {
    agencyprofiles,
    loading,
    error,
    profile,
    students,
  } = useSelector((state) => state.agencyProfile);

  const [selectedId, setSelectedId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Students modal
  const [studentsModal, setStudentsModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const agenciesPerPage = 8;

  useEffect(() => {
    dispatch(fetchAgencyAllpprofile());
  }, [dispatch]);

  useEffect(() => {
    setFiltered(agencyprofiles || []);
  }, [agencyprofiles]);

  // Search functionality
  const handleSearch = useCallback(
    debounce((text) => {
      const lower = text.toLowerCase();
      const result = (agencyprofiles || []).filter(
        (a) =>
          a.organizationName?.toLowerCase().includes(lower) ||
          a.email?.toLowerCase().includes(lower) ||
          a.organizationAddress?.toLowerCase().includes(lower)
      );
      setFiltered(result);
    }, 250),
    [agencyprofiles]
  );

  const onSearchChange = (e) => {
    const value = e.target.value;
    setSearchText(value);
    handleSearch(value);
  };

  // On agency click, fetch profile and its students
  const handleView = (record) => {
    setSelectedId(record._id);
    dispatch(fetchAgencyProfile(record._id));
    dispatch(fetchStudentsByCreatedBy(record.user));
    setCurrentPage(1);
  };

  const handleBack = () => {
    setSelectedId(null);
    setCurrentPage(1);
    setSelectedStudent(null);
  };

  // Pagination
  const paginatedAgencies = filtered.slice(
    (currentPage - 1) * agenciesPerPage,
    currentPage * agenciesPerPage
  );

  // Students Table Columns
  const studentsColumns = [
    {
      title: "Name",
      dataIndex: "fullName",
      key: "fullName",
      render: (t, rec) => (
        <span className="flex items-center gap-2">
          <Avatar src={rec.photo} icon={<UserOutlined />} size={36} />
          {t}
        </span>
      ),
    },
    {
      title: "Mobile",
      dataIndex: "mobile",
      key: "mobile",
    },
    {
      title: "Training",
      dataIndex: "trainingCourse",
      key: "trainingCourse",
      render: (t) => t || "N/A"
    },
    {
      title: "Status",
      dataIndex: "selectionStatus",
      key: "selectionStatus",
      render: (t) => (
        <Tag color={
          t === "selected" ? "green"
            : t === "pending" ? "blue"
            : t === "not selected" ? "red"
            : "orange"
        }>
          {t}
        </Tag>
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => { setSelectedStudent(record); setStudentsModal(true); }}
        >
          View
        </Button>
      ),
    },
  ];

  // Agencies Table Columns
  const columns = [
    {
      title: "S.No.",
      key: "serial",
      align: "center",
      width: 70,
      render: (_, __, index) => <Text>{(currentPage - 1) * agenciesPerPage + index + 1}</Text>,
    },
    {
      title: "Organization Name",
      dataIndex: "organizationName",
      key: "organizationName",
      render: (t) => <span className="font-semibold text-base">{t}</span>,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (text) => (
        <a href={`mailto:${text}`} className="text-blue-600 underline">{text}</a>
      ),
    },
    {
      title: "Project",
      dataIndex: "projectName",
      key: "projectName",
    },
    {
      title: "Address",
      dataIndex: "organizationAddress",
      key: "organizationAddress",
      render: (t) => <span><EnvironmentOutlined /> {t}</span>,
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button
          type="link"
          onClick={() => handleView(record)}
          icon={<EyeOutlined />}
          className="font-semibold text-blue-700"
        >
          View Profile
        </Button>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-8 min-h-[80vh] bg-gradient-to-br from-white to-slate-50">
      <Title level={2} className="mb-6 text-blue-700 font-bold">
        Agency Profiles
      </Title>
      {loading && <Spin size="large" className="my-10 flex justify-center" />}
      {error && <p className="text-red-600">Error: {error}</p>}

      {/* Agencies List Table */}
      {!loading && !selectedId && (
        <>
          <div className="mb-6 flex flex-col md:flex-row items-start md:items-center gap-4">
            <Input
              placeholder="Search by name, email, or address"
              value={searchText}
              onChange={onSearchChange}
              className="w-full md:w-[400px] rounded-lg"
              allowClear
              size="large"
              prefix={<SearchIcon />}
            />
          </div>
          <Card className="shadow-xl rounded-xl border-0">
            <Table
              dataSource={paginatedAgencies}
              columns={columns}
              rowKey="_id"
              bordered={false}
              pagination={false}
              className="rounded-xl"
              scroll={{ x: "max-content" }}
              locale={{ emptyText: <Empty description="No agencies found" /> }}
            />
            <div className="flex justify-end mt-3">
              <Pagination
                current={currentPage}
                pageSize={agenciesPerPage}
                total={filtered.length}
                onChange={setCurrentPage}
                showSizeChanger={false}
              />
            </div>
          </Card>
        </>
      )}

      {/* Agency Profile View */}
      {!loading && selectedId && profile && (
        <Card
          className="shadow-2xl rounded-2xl max-w-5xl mx-auto border-0"
          bodyStyle={{ padding: 0 }}
          extra={
            <Button icon={<ArrowLeftOutlined />} onClick={handleBack} size="middle">
              Back to List
            </Button>
          }
        >
          <div className="p-0 md:p-6 bg-gradient-to-br from-white via-blue-50 to-white">
            {/* Agency Info */}
            <Row gutter={[24, 16]}>
              <Col xs={24} md={8} className="flex flex-col items-center">
                <Avatar
                  src={profile.profile?.photo}
                  size={120}
                  className="shadow-lg border-4 border-white"
                  icon={<IdcardOutlined />}
                />
                <Title level={4} className="mt-2 text-blue-700 font-semibold">
                  {profile.profile?.organizationName}
                  <span className="ml-2 align-middle">
                    {profile.profile?.isVerifiedByAdmin ? (
                      <CheckCircleTwoTone twoToneColor="#52c41a" />
                    ) : (
                      <CloseCircleTwoTone twoToneColor="#faad14" />
                    )}
                  </span>
                </Title>
                <Paragraph className="m-0 flex items-center gap-2">
                  <MailOutlined /> {profile.profile?.email}
                </Paragraph>
                <Paragraph className="m-0 flex items-center gap-2">
                  <PhoneOutlined /> {profile.profile?.phone}
                </Paragraph>
              </Col>
              <Col xs={24} md={16}>
                <div className="flex flex-wrap gap-x-10 gap-y-2 mb-2">
                  <Paragraph className="m-0 flex items-center gap-2">
                    <EnvironmentOutlined />
                    <span>{profile.profile?.organizationAddress}</span>
                  </Paragraph>
                  <Paragraph className="m-0 flex items-center gap-2">
                    <SolutionOutlined />
                    <span>{profile.profile?.organizationType}</span>
                  </Paragraph>
                </div>
                <Paragraph className="m-0 mt-1 text-gray-600">
                  <strong>Project Name:</strong> {profile.profile?.projectName || "N/A"}
                  <span className="ml-4">
                    <strong>Placement Count:</strong> {profile.profile?.placementCount || "N/A"}
                  </span>
                </Paragraph>
                <Paragraph className="m-0 text-gray-600">
                  <strong>Centers Location:</strong> {profile.profile?.centersLocation || "N/A"}
                  <span className="ml-4">
                    <strong>Trade:</strong> {profile.profile?.trade || "N/A"}
                  </span>
                </Paragraph>
                <Paragraph className="m-0 mt-2">
                  <strong>GST:</strong> {profile.profile?.gst || "N/A"}
                  <span className="ml-4">
                    <strong>PAN:</strong>{" "}
                    {profile.profile?.pan ? renderFilePreview(profile.profile.pan) : "N/A"}
                    <span className="ml-3" />
                    <strong>TAN:</strong>{" "}
                    {profile.profile?.tan ? renderFilePreview(profile.profile.tan) : "N/A"}
                  </span>
                </Paragraph>
                <Paragraph className="mt-2">
                  <strong>Other Info:</strong> {profile.profile?.otherInfo || "N/A"}
                </Paragraph>
              </Col>
            </Row>
            <Divider className="my-4" />
            <Title level={4} className="mt-0 mb-2 text-blue-700">
              Agency Students
            </Title>
            <Table
              dataSource={students}
              rowKey="_id"
              columns={studentsColumns}
              pagination={{ pageSize: 8 }}
              className="rounded-lg bg-white"
              locale={{ emptyText: <Empty description="No students found" /> }}
            />
          </div>
        </Card>
      )}

      {/* Student Modal */}
      <Modal
        open={studentsModal}
        onCancel={() => setStudentsModal(false)}
        footer={null}
        width={520}
        title={<span className="text-blue-700 font-semibold">Student Profile</span>}
      >
        {selectedStudent ? (
          <div className="flex flex-col items-center px-2 pb-2">
            {/* Avatar and Name */}
            <Avatar
              src={selectedStudent.photo}
              size={80}
              icon={<UserOutlined />}
              className="mb-3 shadow border border-gray-200"
            />
            <Title level={4} className="mb-1">{selectedStudent.fullName}</Title>
            {/* <Tag color={selectedStudent.selectionStatus === "selected"
                ? "green"
                : selectedStudent.selectionStatus === "pending"
                  ? "blue"
                  : selectedStudent.selectionStatus === "not selected"
                    ? "red"
                    : "orange"   
              }
              className="mb-2 text-sm"
            >
              {selectedStudent.selectionStatus?.toUpperCase()}
            </Tag> */}

            {/* Personal Info */}
            <Divider className="mt-1 mb-2">Personal Info</Divider>
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mb-2">
              <Text><UserOutlined /> Guardian: {selectedStudent.guardianName || "N/A"}</Text>
              <Text><MailOutlined /> Email: <a href={`mailto:${selectedStudent.email}`}>{selectedStudent.email}</a></Text>
              <Text><PhoneOutlined /> Mobile: {selectedStudent.mobile || "N/A"}</Text>
              <Text><CalendarOutlined /> DOB: {selectedStudent.dob ? new Date(selectedStudent.dob).toLocaleDateString() : "N/A"}</Text>
              <Text><UserOutlined /> Gender: {selectedStudent.gender || "N/A"}</Text>
            </div>
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mb-2">
              <Text>Permanent Address: {selectedStudent.permanentAddress || "N/A"}</Text>
              <Text>Current Address: {selectedStudent.currentAddress || "N/A"}</Text>
            </div>

            {/* Socio-Economic Details */}
            <Divider className="mt-3 mb-2">Socio-Economic Details</Divider>
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mb-2">
              <Text>Religion: {selectedStudent.religion || "N/A"}</Text>
              <Text>Marital Status: {selectedStudent.maritalStatus || "N/A"}</Text>
            </div>

            {/* Education */}
            <Divider className="mt-3 mb-2">Education</Divider>
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mb-2">
              <Text>Highest Qualification: {selectedStudent.highestQualification || "N/A"}</Text>
              <Text>10th Marks: {selectedStudent.tenthMarks || "N/A"}</Text>
              <Text>12th Marks: {selectedStudent.twelfthMarks || "N/A"}</Text>
              <Text>Diploma Details: {selectedStudent.diplomaDetails || "N/A"}</Text>
            </div>

            {/* Training Program */}
            <Divider className="mt-3 mb-2">Training Program</Divider>
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mb-2">
              <Text>Training Course: {selectedStudent.trainingCourse || "N/A"}</Text>
              <Text>Govt Project: {selectedStudent.govtProjectName || "N/A"}</Text>
              <Text>Batch Start: {selectedStudent.batchStartDate || "N/A"}</Text>
              <Text>Batch End: {selectedStudent.batchEndDate || "N/A"}</Text>
            </div>

            {/* Employment Preferences */}
            <Divider className="mt-3 mb-2">Employment Preferences</Divider>
            <div className="w-full flex flex-wrap gap-2 mb-2">
              <Text>Sector: {selectedStudent.preferredSector || "N/A"}</Text>
              {(selectedStudent.preferredLocation && selectedStudent.preferredLocation.length > 0)
                ? selectedStudent.preferredLocation.map((loc, idx) => (
                    <Tag key={idx} color="purple">{loc}</Tag>
                  ))
                : <span className="text-gray-500">No Preferred Location</span>
              }
            </div>

            {/* Employment Status */}
            <Divider className="mt-3 mb-2">Post-Training Status</Divider>
            <div className="w-full mb-2">
              <Tag color={
                selectedStudent.employmentStatus === "Employed"
                  ? "green"
                  : selectedStudent.employmentStatus === "Unemployed"
                  ? "red"
                  : "gold"
              }>
                {selectedStudent.employmentStatus || "Unemployed"}
              </Tag>
            </div>

            {/* Additional Details */}
            <Divider className="mt-3 mb-2">Additional Details</Divider>
            <div className="w-full flex flex-wrap gap-2 mb-2">
              <Tag color={selectedStudent.computerSkills ? "green" : "red"}>
                Computer Skills: {selectedStudent.computerSkills ? "Yes" : "No"}
              </Tag>
              {(selectedStudent.languages && selectedStudent.languages.length > 0)
                ? selectedStudent.languages.map((lang, idx) => (
                    <Tag key={idx} color="geekblue">{lang}</Tag>
                  ))
                : <span className="text-gray-500">No Languages Listed</span>
              }
            </div>

            {/* Documents */}
            <Divider className="mt-3 mb-2">Documents</Divider>
            <div className="w-full flex flex-col gap-2 mb-2">
              <div>
                <Text strong>Aadhaar Scan:</Text>
                <div className="mt-1">
                  {renderFilePreview(selectedStudent.aadhaarScan)}
                </div>
              </div>
              <div>
                <Text strong>Photo:</Text>
                <div className="mt-1">
                  {selectedStudent.photo ? (
                    <Image src={selectedStudent.photo} width={120} alt="Photo" className="rounded shadow" />
                  ) : (
                    <span className="text-gray-500">Not uploaded</span>
                  )}
                </div>
              </div>
            </div>

            {/* Parent Contact */}
            <Divider className="mt-3 mb-2">Parent/Guardian Contact</Divider>
            <div className="w-full flex flex-col gap-1 mb-2">
              <Text>Name: {selectedStudent.parentContact?.name || "N/A"}</Text>
              <Text>Phone: {selectedStudent.parentContact?.phone || "N/A"}</Text>
              <Text>Email: {selectedStudent.parentContact?.email || "N/A"}</Text>
            </div>

            {/* Timestamp */}
            <Divider className="mt-4 mb-1" />
            <div className="w-full flex flex-col gap-1 text-xs text-gray-400 text-center">
              <div>Created: {selectedStudent.createdAt ? new Date(selectedStudent.createdAt).toLocaleString() : "N/A"}</div>
              <div>Last Updated: {selectedStudent.updatedAt ? new Date(selectedStudent.updatedAt).toLocaleString() : "N/A"}</div>
            </div>
          </div>
        ) : (
          <Spin />
        )}
      </Modal>
    </div>
  );
};

function SearchIcon() {
  return (
    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <circle cx={11} cy={11} r={8} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
    </svg>
  );
}

export default AgencyProfile;
