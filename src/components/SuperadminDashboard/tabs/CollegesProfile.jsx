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
  Tooltip,
  Badge,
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
  GlobalOutlined,
  DownloadOutlined,
  FilePdfOutlined,
  LinkOutlined,
  FileImageOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCollegeAllpprofile,
  fetchCollegesProfile,
  fetchStudentsByCreatedBy,
} from "../../../redux/collegeProfiles/CollegeProfileSlice";
import debounce from "lodash.debounce";

const { Title, Paragraph, Text } = Typography;

function SearchIcon() {
  return (
    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <circle cx={11} cy={11} r={8} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
    </svg>
  );
}

// File preview for PDF/Image/Link fields
const FilePreview = ({ url, label = "View" }) => {
  if (!url) return <Text type="secondary">N/A</Text>;
  if (url.match(/\.(jpeg|jpg|png|webp)$/i))
    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        <Image
          src={url}
          alt={label}
          width={110}
          className="rounded shadow"
          preview={{ mask: <FileImageOutlined style={{ fontSize: 18 }} /> }}
        />
      </a>
    );
  if (url.match(/\.pdf$/i))
    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        <Button
          icon={<FilePdfOutlined />}
          type="link"
          size="small"
          className="text-blue-700 px-0"
        >
          PDF Preview
        </Button>
      </a>
    );
  // Other file types or plain string
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="underline text-blue-600">
      <FileTextOutlined /> {label}
    </a>
  );
};

// Download/view for PAN/recognition cert
const FileLink = ({ value, label }) => {
  if (!value) return <Text type="secondary">N/A</Text>;
  const isUrl = /^https?:\/\//i.test(value) || value.match(/\.(pdf|jpg|jpeg|png|webp)$/i);
  return isUrl ? (
    <a href={value} target="_blank" rel="noopener noreferrer">
      <Button
        icon={value.match(/pdf$/i) ? <FilePdfOutlined /> : <DownloadOutlined />}
        size="small"
        type="primary"
        ghost
        style={{ marginRight: 6 }}
      >
        {label}
      </Button>
    </a>
  ) : (
    <Text copyable>{value}</Text>
  );
};

const CollegesProfile = () => {
  const dispatch = useDispatch();

  const {
    collegeprofiles,
    loading,
    error,
    profile,
    students,
  } = useSelector((state) => state.collegeProfile);

  const [selectedId, setSelectedId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Students modal
  const [studentsModal, setStudentsModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const collegesPerPage = 8;

  useEffect(() => {
    dispatch(fetchCollegeAllpprofile());
  }, [dispatch]);

  useEffect(() => {
    setFiltered(collegeprofiles || []);
  }, [collegeprofiles]);

  // Search functionality
  const handleSearch = useCallback(
    debounce((text) => {
      const lower = text.toLowerCase();
      const result = (collegeprofiles || []).filter(
        (col) =>
          col.institutionName?.toLowerCase().includes(lower) ||
          col.email?.toLowerCase().includes(lower) ||
          col.address?.toLowerCase().includes(lower)
      );
      setFiltered(result);
    }, 250),
    [collegeprofiles]
  );

  const onSearchChange = (e) => {
    const value = e.target.value;
    setSearchText(value);
    handleSearch(value);
  };

  // On college click, fetch profile and its students
  const handleView = (record) => {
    setSelectedId(record._id);
    dispatch(fetchCollegesProfile(record._id));
    dispatch(fetchStudentsByCreatedBy(record.user));
    setCurrentPage(1);
  };

  const handleBack = () => {
    setSelectedId(null);
    setCurrentPage(1);
    setSelectedStudent(null);
  };

  // Pagination
  const paginatedColleges = filtered.slice(
    (currentPage - 1) * collegesPerPage,
    currentPage * collegesPerPage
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
      title: "Email",
      dataIndex: "email",
      key: "email",
      render: (text) => (
        <a href={`mailto:${text}`} className="text-blue-600 underline">{text}</a>
      ),
    },
    {
      title: "Course",
      dataIndex: "course",
      key: "course",
      render: (c) => <Tag color="blue">{c}</Tag>,
    },
    {
      title: "CGPA",
      dataIndex: "cgpa",
      key: "cgpa",
      responsive: ["md"],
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

  // Colleges Table Columns
  const columns = [
    {
      title: "S.No.",
      key: "serial",
      align: "center",
      width: 70,
      render: (_, __, index) => <Text>{(currentPage - 1) * collegesPerPage + index + 1}</Text>,
    },
    {
      title: "Logo",
      key: "logo",
      align: "center",
      width: 64,
      render: (_, rec) =>
        <Avatar
          src={rec.logo}
          size={40}
          icon={<IdcardOutlined />}
          style={{ background: "#eaf4ff", boxShadow: "0 2px 8px #d9eaff4d" }}
        />,
    },
    {
      title: "College Name",
      dataIndex: "institutionName",
      key: "institutionName",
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
      title: "Address",
      dataIndex: "address",
      key: "address",
      responsive: ["md"],
      render: (t) => <span><EnvironmentOutlined /> {t}</span>,
    },
    // {
    //   title: "Courses",
    //   dataIndex: "coursesOffered",
    //   key: "coursesOffered",
    //   responsive: ["lg"],
    //   render: (courses) =>
    //     (courses || []).map((c, idx) => (
    //       <Tag key={idx} color="blue" className="text-xs">{c}</Tag>
    //     )),
    // },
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
      <Title level={2} className="mb-6 text-blue-700 font-bold tracking-wide drop-shadow-sm">
        <IdcardOutlined className="mr-2" /> College Profiles
      </Title>
      {loading && <Spin size="large" className="my-10 flex justify-center" />}
      {error && <p className="text-red-600">Error: {error}</p>}

      {/* Colleges List Table */}
      {!loading && !selectedId && (
        <>
          <div className="mb-6 flex flex-col md:flex-row items-start md:items-center gap-4">
            <Input
              placeholder="Search by college name, email, or address"
              value={searchText}
              onChange={onSearchChange}
              className="w-full md:w-[400px] rounded-xl shadow"
              allowClear
              size="large"
              prefix={<SearchIcon />}
            />
          </div>
          <Card className="shadow-2xl rounded-2xl border-0 bg-white">
            <Table
              dataSource={paginatedColleges}
              columns={columns}
              rowKey="_id"
              bordered={false}
              pagination={false}
              className="rounded-xl"
              scroll={{ x: "max-content" }}
              locale={{ emptyText: <Empty description="No colleges found" /> }}
            />
            <div className="flex justify-end mt-3">
              <Pagination
                current={currentPage}
                pageSize={collegesPerPage}
                total={filtered.length}
                onChange={setCurrentPage}
                showSizeChanger={false}
              />
            </div>
          </Card>
        </>
      )}

      {/* College Profile View */}
      {!loading && selectedId && profile && (
        <Card
          className="shadow-2xl rounded-2xl max-w-7xl mx-auto border-0"
          bodyStyle={{ padding: 0 }}
          extra={
            <Button icon={<ArrowLeftOutlined />} onClick={handleBack} size="middle">
              Back to List
            </Button>
          }
        >
          <div className="p-0 md:p-8 bg-gradient-to-br from-white via-blue-50 to-white">
            <Row gutter={[36, 16]} className="mb-2 border-b pb-6">
              <Col xs={24} md={7} className="flex flex-col items-center justify-center mb-4">
                <Badge
                  offset={[0, 6]}
                  size="default"
                >
                  <Avatar
                    src={profile.profile?.logo}
                    size={120}
                    className="shadow-xl border-4 border-white mb-3"
                    icon={<IdcardOutlined />}
                  />
                </Badge>
                <Title level={4} className="mt-2 text-blue-700 font-semibold text-center">
                  {profile.profile?.institutionName}
                </Title>
                {/* <Tag color={profile.profile?.isVerifiedByAdmin ? "success" : "orange"}>
                  {profile.profile?.isVerifiedByAdmin ? "Verified" : "Pending"}
                </Tag> */}
                {profile.profile?.website && (
                  <Paragraph className="mt-2 mb-1 flex items-center gap-2">
                    <GlobalOutlined />
                    <a
                      href={profile.profile.website.startsWith("http")
                        ? profile.profile.website
                        : "https://" + profile.profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-blue-600 font-medium"
                    >
                      {profile.profile.website}
                    </a>
                  </Paragraph>
                )}
                <Paragraph className="flex items-center gap-2 mb-1">
                  <MailOutlined /> {profile.profile?.email}
                </Paragraph>
                <Paragraph className="flex items-center gap-2">
                  <PhoneOutlined /> {profile.profile?.phone}
                </Paragraph>
                <div className="mt-1 flex flex-wrap gap-1">
                  {profile.profile?.social?.map((link, idx) => (
                    <a
                      key={idx}
                      href={/^https?:\/\//.test(link) ? link : "https://" + link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Tag color="geekblue" className="rounded-full text-xs px-3 py-1 font-medium shadow">
                        {link.replace(/(^\w+:|^)\/\//, "")}
                      </Tag>
                    </a>
                  ))}
                </div>
              </Col>
              <Col xs={24} md={17}>
                <Row gutter={[10, 2]} className="mb-1">
                  <Col span={24}>
                    <Paragraph className="flex items-center gap-2 mb-1">
                      <EnvironmentOutlined /> <Text strong>Address:</Text> {profile.profile?.address || <Text type="secondary">N/A</Text>}
                    </Paragraph>
                  </Col>
                  <Col span={24}>
                    <Paragraph className="flex items-center gap-2 mb-1">
                      <SolutionOutlined /> <Text strong>Type:</Text> {profile.profile?.institutionType || <Text type="secondary">N/A</Text>}
                    </Paragraph>
                  </Col>
                </Row>
                <Paragraph className="m-0 mt-1 text-gray-600">
                  <strong>Established:</strong> {profile.profile?.yearEstablished || "N/A"}
                  <span className="ml-4">
                    <strong>Accreditation:</strong>{" "}
                    {(profile.profile?.accreditation || []).map((ac, idx) => (
                      <Tag key={idx} color="green" className="ml-1">{ac}</Tag>
                    ))}
                  </span>
                </Paragraph>
                <Paragraph className="m-0 text-gray-600">
                  <strong>Contact No:</strong> {profile.profile?.contactNumber || "N/A"}
                  <span className="ml-4">
                    <strong>Official Email:</strong> {profile.profile?.officialEmail || "N/A"}
                  </span>
                </Paragraph>
                <Divider className="my-3" />
                <Paragraph>
                  <strong>Placement Officer:</strong>{" "}
                  {profile.profile?.placementContact?.officerName || "N/A"}
                  {profile.profile?.placementContact?.designation &&
                    ` (${profile.profile.placementContact.designation})`}
                  <br />
                  {profile.profile?.placementContact?.email &&
                    (<><MailOutlined /> {profile.profile.placementContact.email} &nbsp;</>)}
                  {profile.profile?.placementContact?.mobile &&
                    (<><PhoneOutlined /> {profile.profile.placementContact.mobile}</>)}
                </Paragraph>
                <Divider className="my-3" />
                <Row gutter={[16, 8]}>
                  <Col>
                    <Text strong>Recognition Certificate: </Text>
                    <FileLink value={profile.profile?.recognitionCert} label="Recognition Cert" />
                  </Col>
                  <Col>
                    <Text strong>PAN: </Text>
                    <FileLink value={profile.profile?.panCard} label="PAN" />
                  </Col>
                </Row>
                <Divider className="my-3" />
                <Paragraph className="mt-2 mb-0">
                  <strong>Courses Offered:</strong>{" "}
                  {(profile.profile?.coursesOffered || []).map((course, idx) => (
                    <Tag key={idx} color="blue" className="ml-1">{course}</Tag>
                  ))}
                </Paragraph>
                <Paragraph className="text-gray-600 mb-0">
                  <strong>Placement Stats:</strong> {profile.profile?.placementStats || "N/A"}
                </Paragraph>
              </Col>
            </Row>
            <Divider className="my-4" />
            <Title level={4} className="mt-0 mb-2 text-blue-700">
              College Students
            </Title>
            <Table
              dataSource={students}
              rowKey="_id"
              columns={studentsColumns}
              pagination={{ pageSize: 8 }}
              className="rounded-lg bg-white"
              locale={{ emptyText: <Empty description="No students found" /> }}
              scroll={{ x: true }}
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
        bodyStyle={{ padding: 0 }}
      >
        {selectedStudent ? (
          <div className="flex flex-col items-center px-2 pb-2">
            <Avatar
              src={selectedStudent.photo}
              size={90}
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
            <Divider className="mt-1 mb-2">Personal Info</Divider>
            <Row gutter={16} className="w-full mb-2">
              <Col span={12}>
                <Text><MailOutlined /> <b>Email:</b> <a href={`mailto:${selectedStudent.email}`}>{selectedStudent.email}</a></Text>
              </Col>
              <Col span={12}>
                <Text><PhoneOutlined /> <b>Phone:</b> {selectedStudent.phone || "N/A"}</Text>
              </Col>
              <Col span={12}>
                <Text><UserOutlined /> <b>Gender:</b> {selectedStudent.gender || "N/A"}</Text>
              </Col>
              <Col span={12}>
                <Text><CalendarOutlined /> <b>DOB:</b> {selectedStudent.dob ? new Date(selectedStudent.dob).toLocaleDateString() : "N/A"}</Text>
              </Col>
              <Col span={24}>
                <Text><EnvironmentOutlined /> <b>Nationality:</b> {selectedStudent.nationality || "N/A"}</Text>
              </Col>
            </Row>
            <Row gutter={16} className="w-full mb-2">
              <Col span={12}><Text><b>Permanent Address:</b> {selectedStudent.address?.permanent || "N/A"}</Text></Col>
              <Col span={12}><Text><b>Current Address:</b> {selectedStudent.address?.current || "N/A"}</Text></Col>
            </Row>
            <Divider className="mt-2 mb-2">Documents</Divider>
            <Row gutter={16} className="w-full mb-2">
              <Col span={8}>
                <Text strong>Aadhaar:</Text>
                <div className="mt-1">{FilePreview({ url: selectedStudent.aadhaar, label: "Aadhaar" })}</div>
              </Col>
              <Col span={8}>
                <Text strong>Photo:</Text>
                <div className="mt-1">{FilePreview({ url: selectedStudent.photo, label: "Photo" })}</div>
              </Col>
              <Col span={8}>
                <Text strong>Resume:</Text>
                <div className="mt-1">{FilePreview({ url: selectedStudent.resume, label: "Resume" })}</div>
              </Col>
            </Row>
            <Divider className="mt-2 mb-2">Education</Divider>
            <Row gutter={16} className="w-full mb-2">
              <Col span={12}><Text><b>Course:</b> {selectedStudent.course || "N/A"}</Text></Col>
              <Col span={12}><Text><b>Department:</b> {selectedStudent.department || "N/A"}</Text></Col>
              <Col span={12}><Text><b>Roll No:</b> {selectedStudent.collegeRollNo || "N/A"}</Text></Col>
              <Col span={12}><Text><b>Admission:</b> {selectedStudent.yearOfAdmission || "N/A"}</Text></Col>
              <Col span={12}><Text><b>Passing Year:</b> {selectedStudent.yearOfPassing || "N/A"}</Text></Col>
              <Col span={12}><Text><b>CGPA:</b> {selectedStudent.cgpa || "N/A"}</Text></Col>
              <Col span={12}><Text><b>Backlogs:</b> {selectedStudent.backlogs || "0"}</Text></Col>
            </Row>
            <Divider className="mt-2 mb-2">Skills</Divider>
            <div className="w-full flex flex-wrap gap-2 mb-2">
              {(selectedStudent.skills && selectedStudent.skills.length > 0)
                ? selectedStudent.skills.map((s, idx) => (
                    <Tag key={idx} color="blue">{s}</Tag>
                  ))
                : <span className="text-gray-500">N/A</span>
              }
            </div>
            <Divider className="mt-2 mb-2">Languages</Divider>
            <div className="w-full flex flex-wrap gap-2 mb-2">
              {(selectedStudent.languages && selectedStudent.languages.length > 0)
                ? selectedStudent.languages.map((lang, idx) => (
                    <Tag key={idx} color="geekblue">
                      {lang.name} <span className="text-xs text-gray-600 ml-1">({lang.proficiency})</span>
                    </Tag>
                  ))
                : <span className="text-gray-500">N/A</span>
              }
            </div>
            <Divider className="mt-2 mb-2">Career Preferences</Divider>
            <div className="w-full flex flex-wrap gap-2 mb-2">
              {(selectedStudent.preferredLocation && selectedStudent.preferredLocation.length > 0)
                ? selectedStudent.preferredLocation.map((loc, idx) => (
                    <Tag key={idx} color="purple">{loc}</Tag>
                  ))
                : <span className="text-gray-500">N/A</span>
              }
            </div>
            <Divider className="mt-2 mb-2">Parent/Guardian Contact</Divider>
            <Row gutter={16} className="w-full mb-2">
              <Col span={12}><Text><b>Name:</b> {selectedStudent.parentContact?.name || "N/A"}</Text></Col>
              <Col span={12}><Text><b>Phone:</b> {selectedStudent.parentContact?.phone || "N/A"}</Text></Col>
              <Col span={24}><Text><b>Email:</b> {selectedStudent.parentContact?.email || "N/A"}</Text></Col>
            </Row>
            <Divider className="mt-3 mb-1" />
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

export default CollegesProfile;
