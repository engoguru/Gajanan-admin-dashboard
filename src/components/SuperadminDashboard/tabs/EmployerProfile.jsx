import React, { useEffect, useState, useCallback } from "react";
import {
  Table, Input, Button, Card, Divider, Spin, Typography, Modal, Pagination, Empty, Tooltip, Tag, Avatar, Row, Col, message,
} from "antd";
import {
  EyeOutlined, ArrowLeftOutlined, TeamOutlined, UserOutlined, MailOutlined, PhoneOutlined,
  EnvironmentOutlined, GlobalOutlined, SolutionOutlined, ContactsOutlined, CheckCircleTwoTone, CloseCircleTwoTone,
  DownloadOutlined, FilePdfOutlined, FileTextOutlined, LinkOutlined
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { fetchEmployerAllpprofile, fetchEmployerProfile } from "../../../redux/companyProfiles/EmployerProfileSlice";
import debounce from "lodash.debounce";

const { Title, Paragraph, Text } = Typography;

// Custom Search Icon SVG (styled for light theme)
function SearchIcon() {
  return (
    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <circle cx={11} cy={11} r={8} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
    </svg>
  );
}

const InfoRow = ({ icon, label, value, copyable = false }) => (
  <Row className="mb-1" align="middle" gutter={10}>
    <Col>{icon}</Col>
    <Col>
      <Text strong>{label}: </Text>
      {value
        ? (
          <span>
            {copyable
              ? <Text copyable={{ text: value }}>{value}</Text>
              : value
            }
          </span>
        )
        : <Text type="secondary">N/A</Text>
      }
    </Col>
  </Row>
);

// PAN/License/CIN/GST File handler
const FileLink = ({ value, label }) => {
  if (!value) return <Text type="secondary">N/A</Text>;

  const isFile = /\.(pdf|jpg|jpeg|png|docx?|xls|pptx?|txt)$/i.test(value) || value.startsWith("http");
  const fileName = typeof value === "string" ? value.split("/").pop() : label;

  const handleDownload = (e) => {
    e.preventDefault();
    window.open(value, "_blank", "noopener noreferrer");
  };

  return (
    <span className="flex gap-2 items-center">
      <Tooltip title="View or Download">
        <Button
          size="small"
          type="primary"
          shape="circle"
          icon={/pdf$/i.test(value) ? <FilePdfOutlined /> : <FileTextOutlined />}
          onClick={handleDownload}
          style={{ marginRight: 6, background: "#f5f7fa" }}
        />
      </Tooltip>
      <a
        href={value}
        download
        target="_blank"
        rel="noopener noreferrer"
        className="underline text-blue-600 font-medium"
        style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
      >
        {fileName}
      </a>
      <Tooltip title="Download">
        <Button
          size="small"
          shape="circle"
          icon={<DownloadOutlined />}
          onClick={handleDownload}
          style={{ background: "#e8f3ff", color: "#1677ff" }}
        />
      </Tooltip>
    </span>
  );
};

const AllCompanies = () => {
  const dispatch = useDispatch();
  const { employerprofiles, loading, error, profile, jobs } = useSelector(state => state.employerProfile);

  const [selectedId, setSelectedId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal states
  const [jobDetails, setJobDetails] = useState(null);
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [applicantsModalOpen, setApplicantsModalOpen] = useState(false);
  const [applicantsJob, setApplicantsJob] = useState(null);
  const [jobseekerModalOpen, setJobseekerModalOpen] = useState(false);
  const [jobseekerDetails, setJobseekerDetails] = useState(null);

  const jobsPerPage = 5;

  useEffect(() => {
    dispatch(fetchEmployerAllpprofile());
  }, [dispatch]);

  useEffect(() => { setFiltered(employerprofiles); }, [employerprofiles]);

  const handleSearch = useCallback(
    debounce((text) => {
      const lower = text.toLowerCase();
      setFiltered(
        employerprofiles.filter(
          (profile) =>
            profile.companyName?.toLowerCase().includes(lower) ||
            profile.email?.toLowerCase().includes(lower) ||
            profile.industry?.toLowerCase().includes(lower)
        )
      );
    }, 300), [employerprofiles]
  );

  const onSearchChange = (e) => {
    const value = e.target.value;
    setSearchText(value);
    handleSearch(value);
  };

  const handleView = (record) => {
    setSelectedId(record._id);
    dispatch(fetchEmployerProfile(record._id));
    setCurrentPage(1);
  };

  const handleBack = () => { setSelectedId(null); setCurrentPage(1); };

  const openJobModal = (job) => { setJobDetails(job); setJobModalOpen(true); };
  const closeJobModal = () => { setJobDetails(null); setJobModalOpen(false); };
  const openApplicantsModal = (job) => { setApplicantsJob(job); setApplicantsModalOpen(true); };
  const closeApplicantsModal = () => { setApplicantsModalOpen(false); setApplicantsJob(null); };

  const openJobseekerModal = (jobseekerProfile, application) => {
    setJobseekerDetails({ ...jobseekerProfile, ...application });
    setJobseekerModalOpen(true);
  };
  const closeJobseekerModal = () => { setJobseekerModalOpen(false); setJobseekerDetails(null); };

  // Data from API
  const companyProfile = profile || {};
  const jobsArr = jobs || companyProfile.jobs || [];
  const paginatedJobs = jobsArr.slice((currentPage - 1) * jobsPerPage, currentPage * jobsPerPage);

  // Main companies table
  const columns = [
    {
      title: "S.No.",
      key: "serial",
      align: "center",
      width: 70,
      render: (_, __, index) => <Text>{(currentPage)}</Text>,
    },
    {
      title: "Logo",
      dataIndex: ["logo", "profile", "photo"],
      key: "logo",
      width: 64,
      align: "center",
      render: (_, rec) =>
        <Avatar
          src={rec.logo || rec.profile?.logo}
          size={44}
          icon={<TeamOutlined />}
          style={{ background: "#f5f8fc", boxShadow: "0 2px 8px #d9eaff4d" }}
        />,
    },
    {
      title: "Company",
      dataIndex: "companyName",
      key: "companyName",
      render: (text, rec) =>
        <span className="font-semibold text-base flex items-center gap-2">
          <TeamOutlined style={{ color: "#1677ff" }} />
          {text}
        </span>,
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
      title: "Industry",
      dataIndex: "industry",
      key: "industry",
      responsive: ["md"],
      render: (text) => <Tag color="cyan">{text}</Tag>,
    },
    {
      title: "Team Size",
      dataIndex: "companySize",
      key: "companySize",
      responsive: ["lg"],
      render: (text) => text || "-",
    },
    {
      title: "Founded",
      dataIndex: "yearEstablished",
      key: "yearEstablished",
      responsive: ["lg"],
      render: (text) => text || "-",
    },
    // {
    //   title: "Status",
    //   dataIndex: "isVerifiedByAdmin",
    //   key: "isVerifiedByAdmin",
    //   align: "center",
    //   render: (v) => v
    //     ? <Tag icon={<CheckCircleTwoTone twoToneColor="#52c41a" />} color="success">Verified</Tag>
    //     : <Tag icon={<CloseCircleTwoTone twoToneColor="#ff4d4f" />} color="error">Not Verified</Tag>,
    // },
    {
      title: "",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Button
          type="link"
          onClick={() => handleView(record)}
          icon={<EyeOutlined />}
          className="font-semibold text-blue-600"
        >
          View
        </Button>
      ),
    },
  ];

  // Job table columns
  const jobsColumns = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      render: (t) => <b className="text-gray-700">{t}</b>,
    },
    {
      title: "Type",
      dataIndex: "jobType",
      key: "jobType",
      render: (t) => <Tag color="purple">{t}</Tag>,
    },
    {
      title: "Location",
      dataIndex: "location",
      key: "location",
      render: (t) => t ? <span><EnvironmentOutlined /> {t}</span> : "-",
    },
    {
      title: "Salary",
      dataIndex: "salary",
      key: "salary",
      render: (t) => (t ? <b className="text-green-700">₹{t}</b> : "N/A"),
    },
    {
      title: "Deadline",
      dataIndex: "deadline",
      key: "deadline",
      render: (d) => (d ? new Date(d).toLocaleDateString() : "N/A"),
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (v) =>
        <Tag color={v ? "green" : "red"}>{v ? "Active" : "Inactive"}</Tag>,
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      render: (_, job) => (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Tooltip title="View Job Details">
            <Button
              icon={<EyeOutlined />}
              onClick={() => openJobModal(job)}
              className="!px-2"
              type="primary"
              ghost
              size="small"
            >
              View
            </Button>
          </Tooltip>
          <Tooltip title="View Applicants">
            <Button
              icon={<TeamOutlined />}
              onClick={() => openApplicantsModal(job)}
              className="!px-2"
              type="default"
              size="small"
            >
              Applicants
            </Button>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-8 min-h-[90vh] bg-gradient-to-br from-white to-blue-50">
      <Title level={2} className="mb-6 text-blue-700 font-bold tracking-wide drop-shadow-sm">
        <TeamOutlined className="mr-2" /> Company Directory
      </Title>
      {loading && <Spin size="large" className="my-10 flex justify-center" />}
      {error && <p className="text-red-600">Error: {error}</p>}

      {/* Companies Table */}
      {!loading && !selectedId && (
        <>
          <div className="mb-8 flex flex-col md:flex-row items-start md:items-center gap-4">
            <Input
              placeholder="Search by company, email, or industry"
              value={searchText}
              onChange={onSearchChange}
              className="w-full md:w-[350px] rounded-xl shadow"
              allowClear
              size="large"
              prefix={<SearchIcon />}
            />
          </div>
          <Card className="shadow-2xl rounded-2xl border-0 bg-white">
            <Table
              dataSource={filtered}
              columns={columns}
              rowKey="_id"
              bordered={false}
              pagination={{ pageSize: 8 }}
              className="rounded-xl"
              scroll={{ x: "max-content" }}
              locale={{ emptyText: <Empty description="No companies found" /> }}
            />
          </Card>
        </>
      )}

      {/* Company Profile View */}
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
          <div className="p-0 md:p-8 bg-gradient-to-br from-white via-blue-50 to-white">
            {/* Info Section */}
            <Row gutter={[40, 8]} className="mb-2 border-b pb-6">
              <Col xs={24} md={7} className="flex flex-col items-center justify-center mb-4">
                <Avatar
                  src={companyProfile.profile?.logo}
                  size={130}
                  className="shadow-xl border-4 border-white mb-3"
                  icon={<TeamOutlined />}
                />
                {/* <Tag color={companyProfile.profile?.isVerifiedByAdmin ? "success" : "red"} className="mt-2 text-lg px-4 py-1 rounded-xl">
                  {companyProfile.profile?.isVerifiedByAdmin ? (
                    <> <CheckCircleTwoTone twoToneColor="#52c41a" /> Verified </>
                  ) : (
                    <> <CloseCircleTwoTone twoToneColor="#ff4d4f" /> Not Verified </>
                  )}
                </Tag> */}
              </Col>
              <Col xs={24} md={17}>
                <Title level={3} className="mb-2 text-blue-700 font-semibold flex items-center gap-2">
                  {companyProfile.profile?.companyName}
                </Title>
                <InfoRow icon={<MailOutlined style={{ color: "#1677ff" }} />} label="Email" value={
                  <a href={`mailto:${companyProfile.profile?.email}`} className="underline text-blue-600">{companyProfile.profile?.email}</a>
                } />
                <InfoRow icon={<PhoneOutlined style={{ color: "#1677ff" }} />} label="Phone" value={companyProfile.profile?.phone} />
                <InfoRow icon={<SolutionOutlined style={{ color: "#1677ff" }} />} label="Industry" value={companyProfile.profile?.industry} />
                <InfoRow icon={<ContactsOutlined style={{ color: "#1677ff" }} />} label="Contact Person"
                  value={companyProfile.profile?.contactPerson?.name + (companyProfile.profile?.contactPerson?.designation ? ` (${companyProfile.profile?.contactPerson?.designation})` : "")}
                />
                <InfoRow icon={<EnvironmentOutlined style={{ color: "#1677ff" }} />} label="Address" value={companyProfile.profile?.address} />
                <InfoRow icon={<GlobalOutlined style={{ color: "#1677ff" }} />} label="Website" value={
                  companyProfile.profile?.website ? (
                    <a
                      href={companyProfile.profile?.website.startsWith("http") ? companyProfile.profile?.website : "https://" + companyProfile.profile?.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-blue-600 font-medium flex gap-1 items-center"
                    >
                      <LinkOutlined /> {companyProfile.profile?.website}
                    </a>
                  ) : undefined
                } />
                <InfoRow icon={<UserOutlined style={{ color: "#1677ff" }} />} label="Company Size" value={companyProfile.profile?.companySize} />
                <InfoRow icon={<UserOutlined style={{ color: "#1677ff" }} />} label="Founded" value={companyProfile.profile?.yearEstablished} />
                {/* Social Links */}
                {companyProfile.profile?.social?.length > 0 && (
                  <Row className="mb-1" gutter={10}>
                    <Col>
                      <Text strong>Social:</Text>
                    </Col>
                    <Col>
                      <div className="flex flex-wrap gap-2">
                        {companyProfile.profile?.social?.map((link, idx) => (
                          <a key={idx} href={/^https?:\/\//.test(link) ? link : `https://${link}`} target="_blank" rel="noopener noreferrer">
                            <Tag color="geekblue" className="rounded-full text-xs px-3 py-1 font-medium shadow">{link.replace(/(^\w+:|^)\/\//, "")}</Tag>
                          </a>
                        ))}
                      </div>
                    </Col>
                  </Row>
                )}
              </Col>
            </Row>
            {/* About Section */}
            <Paragraph className="my-3 text-base">
              <span className="font-semibold text-blue-700">About Company:</span><br />
              {companyProfile.profile?.description || "N/A"}
            </Paragraph>
            {/* Regulatory Section */}
            <Row gutter={[20, 8]} className="mb-2">
              <Col>
                <Text strong>Official Email: </Text>
                {companyProfile.profile?.officialEmail || <Text type="secondary">N/A</Text>}
              </Col>
              <Col>
                <Text strong>GSTIN: </Text>
                <p>{companyProfile.profile?.gstin}</p>
              </Col>
              <Col>
                <Text strong>CIN: </Text>
                <p>{companyProfile.profile?.cin}</p>
              </Col>
              <Col>
                <Text strong>PAN: </Text>
                <FileLink value={companyProfile.profile?.panCard} label="PAN" />
              </Col>
              <Col>
                <Text strong>License: </Text>
                <FileLink value={companyProfile.profile?.license} label="License" />
              </Col>
            </Row>
            <Divider className="my-4" />
            {/* Jobs Table */}
            <Title level={4} className="mt-0 mb-2 text-blue-700">
              Jobs Posted
            </Title>
            <Table
              dataSource={paginatedJobs}
              rowKey="_id"
              pagination={false}
              className="rounded-lg bg-white"
              columns={jobsColumns}
              locale={{ emptyText: <Empty description="No jobs posted" /> }}
            />
            {jobsArr.length > jobsPerPage && (
              <div className="flex justify-end mt-4">
                <Pagination
                  current={currentPage}
                  pageSize={jobsPerPage}
                  total={jobsArr.length}
                  onChange={setCurrentPage}
                  showSizeChanger={false}
                />
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Job Details Modal */}
      <Modal
        open={jobModalOpen}
        onCancel={closeJobModal}
        footer={null}
        width={640}
        title={<span className="font-bold text-blue-700 text-lg">Job Details</span>}
      >
        {jobDetails && (
          <>
            <Title level={4} className="mb-1">{jobDetails.title}</Title>
            <div className="flex flex-wrap gap-2 mb-2">
              <Tag color="purple">{jobDetails.jobType}</Tag>
              <Tag color="blue">{jobDetails.location}</Tag>
              <Tag color="green">{jobDetails.category}</Tag>
            </div>
            <Paragraph><strong>Description:</strong> <br /> {jobDetails.description}</Paragraph>
            <Paragraph><strong>Requirements:</strong> <br /> {jobDetails.requirements}</Paragraph>
            <Paragraph><strong>Education:</strong> {jobDetails.education}</Paragraph>
            <Paragraph>
              <strong>Openings:</strong> {jobDetails.openings}
              <span className="ml-4"><strong>Salary:</strong> <span className="text-green-700">₹{jobDetails.salary}</span></span>
            </Paragraph>
            <Paragraph>
              <strong>Deadline:</strong>{" "}
              {jobDetails.deadline ? new Date(jobDetails.deadline).toLocaleDateString() : "N/A"}
            </Paragraph>
            <div className="my-2">
              <strong>Skills Required:</strong>
              <div className="flex flex-wrap gap-2 mt-1">
                {jobDetails.skillsRequired?.map((skill, idx) => (
                  <Tag key={idx} color="magenta">{skill}</Tag>
                ))}
              </div>
            </div>
            <Paragraph>
              <strong>Status:</strong>{" "}
              <Tag color={jobDetails.isActive ? "green" : "red"}>
                {jobDetails.isActive ? "Active" : "Inactive"}
              </Tag>
            </Paragraph>
          </>
        )}
      </Modal>

      {/* Applicants Modal */}
      <Modal
        open={applicantsModalOpen}
        onCancel={closeApplicantsModal}
        footer={null}
        width={720}
        title={
          applicantsJob
            ? <span className="text-blue-700">Applicants for: <b>{applicantsJob.title}</b></span>
            : "Job Applicants"
        }
      >
        {!applicantsJob ||
        !applicantsJob.applicants ||
        applicantsJob.applicants.length === 0 ? (
          <Empty description="No applicants found." />
        ) : (
          <Table
            dataSource={applicantsJob.applicants}
            columns={[
              {
                title: "Name",
                dataIndex: ["jobseekerProfile", "fullName"],
                key: "name",
                render: (text, record) => (
                  <span className="flex items-center gap-2">
                    <Avatar
                      src={record.jobseekerProfile?.photo}
                      icon={<UserOutlined />}
                      size={36}
                    />
                    <span className="font-medium">{text}</span>
                  </span>
                ),
              },
              {
                title: "Email",
                dataIndex: ["jobseekerProfile", "email"],
                key: "email",
                render: (text) => (
                  <a href={`mailto:${text}`} className="underline text-blue-700">{text}</a>
                ),
              },
              {
                title: "Status",
                dataIndex: "status",
                key: "status",
                render: (t) => (
                  <Tag
                    color={
                      t === "applied"
                        ? "blue"
                        : t === "accepted"
                        ? "green"
                        : t === "rejected"
                        ? "red"
                        : "orange"
                    }
                  >
                    {t}
                  </Tag>
                ),
              },
              {
                title: "Applied At",
                dataIndex: "appliedAt",
                key: "appliedAt",
                render: (date) => new Date(date).toLocaleString(),
              },
              {
                title: "Action",
                key: "action",
                render: (_, record) => (
                  <Button
                    icon={<EyeOutlined />}
                    type="primary"
                    ghost
                    size="small"
                    onClick={() => openJobseekerModal(
                      record.jobseekerProfile,
                      record
                    )}
                  >
                    View
                  </Button>
                ),
              },
            ]}
            rowKey="_id"
            pagination={false}
            className="rounded-xl"
          />
        )}
      </Modal>

      {/* Jobseeker Modal */}
      <Modal
        open={jobseekerModalOpen}
        onCancel={closeJobseekerModal}
        footer={null}
        width={480}
        title={<span className="text-blue-700 font-semibold">Jobseeker Details</span>}
      >
        {jobseekerDetails ? (
          <div className="flex flex-col items-center px-2">
            <Avatar
              src={jobseekerDetails.photo}
              size={80}
              icon={<UserOutlined />}
              className="mb-3 shadow border border-gray-200"
            />
            <Title level={4}>{jobseekerDetails.fullName}</Title>
            <p className="mb-1">
              <MailOutlined /> <a href={`mailto:${jobseekerDetails.email}`} className="underline">{jobseekerDetails.email}</a>
            </p>
            <p className="mb-2">
              <PhoneOutlined /> {jobseekerDetails.phone}
            </p>
            <div className="w-full text-left">
              <Text strong>Education:</Text>
              {Array.isArray(jobseekerDetails.education) ? (
                <ul className="pl-4">
                  {jobseekerDetails.education.map((edu, idx) =>
                    typeof edu === "string" ? (
                      <li key={idx}>{edu}</li>
                    ) : (
                      <li key={idx}>
                        {edu.degree || ""}
                        {edu.qualification ? ` (${edu.qualification})` : ""}
                        {edu.institution ? `, ${edu.institution}` : ""}
                        {edu.graduationYear ? `, ${edu.graduationYear}` : ""}
                        {edu.percentage ? `, ${edu.percentage}%` : ""}
                      </li>
                    )
                  )}
                </ul>
              ) : typeof jobseekerDetails.education === "object" &&
                jobseekerDetails.education !== null ? (
                <div>
                  {jobseekerDetails.education.degree || ""}
                  {jobseekerDetails.education.qualification
                    ? ` (${jobseekerDetails.education.qualification})`
                    : ""}
                  {jobseekerDetails.education.institution
                    ? `, ${jobseekerDetails.education.institution}` : ""}
                  {jobseekerDetails.education.graduationYear
                    ? `, ${jobseekerDetails.education.graduationYear}` : ""}
                  {jobseekerDetails.education.percentage
                    ? `, ${jobseekerDetails.education.percentage}%` : ""}
                </div>
              ) : jobseekerDetails.education ? (
                <span>{jobseekerDetails.education}</span>
              ) : (
                <span>N/A</span>
              )}
            </div>
            <div className="w-full text-left mt-2">
              <Text strong>Skills:</Text>
              <div className="flex flex-wrap gap-1 mb-2 mt-1">
                {jobseekerDetails.skills && Array.isArray(jobseekerDetails.skills) && jobseekerDetails.skills.length
                  ? jobseekerDetails.skills.map((skill, idx) => (
                      <Tag color="blue" key={idx}>
                        {typeof skill === "string" ? skill : JSON.stringify(skill)}
                      </Tag>
                    ))
                  : <span> N/A </span>
                }
              </div>
            </div>
            {jobseekerDetails.status && (
              <p>
                <strong>Application Status:</strong> {jobseekerDetails.status}
              </p>
            )}
            {jobseekerDetails.appliedAt && (
              <p>
                <strong>Applied At:</strong> {new Date(jobseekerDetails.appliedAt).toLocaleString()}
              </p>
            )}
            {jobseekerDetails.resume && (
              <Button
                href={jobseekerDetails.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-2 mt-2"
                type="primary"
                size="small"
                block
                icon={<DownloadOutlined />}
              >
                View Resume
              </Button>
            )}
            {jobseekerDetails.coverLetter && (
              <Button
                href={jobseekerDetails.coverLetter}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-2"
                size="small"
                block
                icon={<FileTextOutlined />}
              >
                View Cover Letter
              </Button>
            )}
          </div>
        ) : (
          <Spin />
        )}
      </Modal>
    </div>
  );
};

export default AllCompanies;
