import React, { useEffect, useState, useCallback } from "react";
import {
  Table,
  Spin,
  Card,
  Button,
  Tag,
  Avatar,
  Input,
  Divider,
  Row,
  Col,
  Space,
  Empty,
  Modal,
  Tooltip
} from "antd";
import {
  User2,
  Mail,
  Briefcase,
  Building2,
  GraduationCap,
  MapPin,
  BadgeCheck,
  DownloadCloud,
  FileBadge2,
  ArrowLeft,
  CalendarDays,
  Phone,
  Layers3,
  Eye
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import debounce from "lodash.debounce";

import {
  fetchAllJobSeekers,
  fetchJobSeekerProfile,
  clearProfile
} from "../../../redux/JobseekerProfiles/JobseekerProfileSlice";

// ---------- ID DOC MODAL ----------
const IDDocModal = ({ visible, onClose, docUrl }) => (
  <Modal
    open={visible}
    onCancel={onClose}
    footer={null}
    centered
    width={420}
    bodyStyle={{ padding: 0, borderRadius: 18, overflow: "hidden" }}
    closeIcon={<span style={{ fontSize: 18, color: "#333" }}>✖</span>}
  >
    <div className="flex flex-col items-center p-4">
      <img
        src={docUrl}
        alt="ID Document"
        className="max-w-full max-h-[330px] rounded-lg border shadow"
        style={{ objectFit: "contain" }}
      />
      <div className="mt-4 flex gap-4">
        <a href={docUrl} download target="_blank" rel="noopener noreferrer">
          <Button icon={<DownloadCloud className="w-4 h-4" />} type="default">
            Download
          </Button>
        </a>
        <a href={docUrl} target="_blank" rel="noopener noreferrer">
          <Button icon={<Eye className="w-4 h-4" />} type="primary">
            Open in Tab
          </Button>
        </a>
      </div>
    </div>
  </Modal>
);

// ---------- PROFILE CARD ----------
const ProfileCard = ({
  profile,
  onBack,
  onShowDoc,
  docModalOpen,
  closeDocModal
}) => (
  <div className="animate-fade-in">
    <Card
      className="rounded-2xl shadow-xl border-0 my-6"
      bodyStyle={{ paddingTop: "1rem" }}
    >
      <Row gutter={[32, 24]}>
        {/* Left Column - Profile Summary */}
        <Col xs={24} md={6} className="flex flex-col items-center">
          <Avatar
            src={profile.profilePhoto}
            size={100}
            className="border-4 border-white shadow-lg mb-3"
          />
          <h2 className="font-bold text-2xl text-gray-900 mb-1">
            {profile.fullName}
          </h2>
          <p className="text-gray-500 text-sm mb-2">
            <Briefcase className="inline-block w-4 h-4 mr-1" />
            {profile.jobTitle || <span className="italic">Job Title</span>}
          </p>
          <Tag color="blue" className="rounded-lg mt-2 mb-2">
            {profile.industry || <span className="italic">Industry</span>}
          </Tag>
          <Button
            icon={<ArrowLeft className="w-4 h-4" />}
            onClick={onBack}
            size="middle"
            block
            className="mt-4 font-semibold rounded-lg"
            style={{
              background: "linear-gradient(90deg,#5eead4,#7dd3fc)",
              color: "#2d3748"
            }}
          >
            Back to List
          </Button>
        </Col>

        {/* Right Column - Details */}
        <Col xs={24} md={17}>
          {/* --- Basic Info --- */}
          <Row gutter={[16, 6]} className="mb-2">
            <Col xs={24} md={12}>
              <ProfileRow
                icon={<Mail className="w-4 h-4" />}
                label="Email"
                value={profile.email}
              />
              <ProfileRow
                icon={<Phone className="w-4 h-4" />}
                label="Phone"
                value={profile.phone || "N/A"}
              />
              <ProfileRow
                icon={<CalendarDays className="w-4 h-4" />}
                label="DOB"
                value={
                  profile.dob
                    ? new Date(profile.dob).toLocaleDateString()
                    : "N/A"
                }
              />
              <ProfileRow
                icon={<FileBadge2 className="w-4 h-4" />}
                label="PAN Number"
                value={profile.panNumber || "N/A"}
              />
            </Col>

            <Col xs={24} md={12}>
              <ProfileRow
                icon={<BadgeCheck className="w-4 h-4" />}
                label="Register As"
                value={profile.registerAs}
              />
              <ProfileRow
                icon={<MapPin className="w-4 h-4" />}
                label="Current Address"
                value={profile.address?.current || "N/A"}
              />
              <ProfileRow
                icon={<MapPin className="w-4 h-4" />}
                label="Permanent Address"
                value={profile.address?.permanent || "N/A"}
              />
            </Col>
          </Row>

          {/* --- Preferences/Skills --- */}
          <Section title="Job Type Preferences">
            <Space wrap>
              {profile.jobTypePreferences?.length ? (
                profile.jobTypePreferences.map((type, idx) => (
                  <Tag color="geekblue" key={idx} className="rounded">
                    {type}
                  </Tag>
                ))
              ) : (
                <span className="italic text-gray-400">N/A</span>
              )}
            </Space>
          </Section>

          <Section title="Skills">
            <Space wrap>
              {profile.skills?.length ? (
                profile.skills.map((skill, idx) => (
                  <Tag color="green" key={idx} className="rounded text-base">
                    {skill}
                  </Tag>
                ))
              ) : (
                <span className="italic text-gray-400">N/A</span>
              )}
            </Space>
          </Section>

          {/* --- Education --- */}
          <Section title="Education">
            <ul className="pl-2">
              {profile.education?.length ? (
                profile.education.map((edu, i) => (
                  <li key={i} className="mb-2 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-cyan-600" />
                    <span>
                      <b>
                        {edu.degree || edu.qualification}
                        {edu.institution || edu.institute
                          ? `, ${edu.institution || edu.institute}`
                          : ""}
                      </b>
                      {edu.graduationYear || edu.year
                        ? ` (${edu.graduationYear || edu.year})`
                        : ""}
                    </span>
                  </li>
                ))
              ) : (
                <span className="italic text-gray-400">N/A</span>
              )}
            </ul>
          </Section>

          {/* --- Employment History (Now in Table) --- */}
          <Section title="Employment History">
            {profile.employmentHistory && profile.employmentHistory.length > 0 ? (
              <Table
                dataSource={profile.employmentHistory}
                rowKey={record => record._id}
                pagination={false}
                size="small"
                bordered
                columns={[
                  {
                    title: (
                      <span>
                        <Building2 className="inline-block w-4 h-4 mb-0.5 text-fuchsia-500" />{" "}
                        Company
                      </span>
                    ),
                    dataIndex: "company",
                    key: "company",
                    render: text => text || "N/A"
                  },
                  {
                    title: "Position",
                    dataIndex: "position",
                    key: "position",
                    render: text => text || "N/A"
                  },
                  {
                    title: "Duration",
                    dataIndex: "duration",
                    key: "duration",
                    render: text => text || "N/A"
                  }
                ]}
              />
            ) : (
              <span className="italic text-gray-400">No employment history available</span>
            )}
          </Section>

          {/* --- Resume --- */}
          <Section title="Resume">
            {profile.resume ? (
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center text-sky-700 hover:text-sky-900 font-semibold gap-1"
              >
                <DownloadCloud className="w-5 h-5" />
                Download Resume
              </a>
            ) : (
              <span className="italic text-gray-400">N/A</span>
            )}
          </Section>

          {/* ---- ID DOCS ---- */}
          <Section title="ID Documents">
            {profile.idDocs?.aadhaar ? (
              <Tooltip title="Click to view Aadhaar document">
                <img
                  src={profile.idDocs.aadhaar}
                  alt="Aadhaar"
                  className="w-32 rounded-lg border border-slate-200 shadow-md cursor-pointer transition hover:scale-105"
                  style={{ marginBottom: 6 }}
                  onClick={onShowDoc}
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === " ") onShowDoc();
                  }}
                />
              </Tooltip>
            ) : (
              <span className="italic text-gray-400">N/A</span>
            )}
          </Section>

          <Divider />
          <Row gutter={16} className="text-gray-500 text-xs md:text-base">
            <Col xs={24} md={12}>
              <span>
                <span className="font-semibold">Created At:</span>{" "}
                {profile.createdAt
                  ? new Date(profile.createdAt).toLocaleString()
                  : "N/A"}
              </span>
            </Col>
            <Col xs={24} md={12}>
              <span>
                <span className="font-semibold">Last Updated:</span>{" "}
                {profile.updatedAt
                  ? new Date(profile.updatedAt).toLocaleString()
                  : "N/A"}
              </span>
            </Col>
          </Row>
        </Col>
      </Row>
    </Card>

    {/* ID DOC MODAL */}
    <IDDocModal
      visible={docModalOpen}
      onClose={closeDocModal}
      docUrl={profile.idDocs?.aadhaar}
    />

    {/* --- Employment History (Now in Table) --- */}
<Section title="Employment History">
  {profile.employmentHistory && profile.employmentHistory.length > 0 ? (
    <Table
      dataSource={profile.employmentHistory}
      rowKey={record => record._id}
      pagination={false}
      size="small"
      bordered
      columns={[
        {
          title: (
            <span>
              <Building2 className="inline-block w-4 h-4 mb-0.5 text-fuchsia-500" />{" "}
              Company
            </span>
          ),
          dataIndex: "company",
          key: "company",
          render: text => text || "N/A"
        },
        {
          title: "Position",
          dataIndex: "position",
          key: "position",
          render: text => text || "N/A"
        },
        {
          title: "Duration",
          dataIndex: "duration",
          key: "duration",
          render: text => text || "N/A"
        }
      ]}
    />
  ) : (
    <span className="italic text-gray-400">No employment history available</span>
  )}
</Section>

  </div>
);

// --- Section Helper ---
function Section({ title, children }) {
  return (
    <div className="my-3">
      <div className="mb-1 flex items-center gap-2 text-gray-800 font-semibold text-base">
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

// --- ProfileRow Helper ---
function ProfileRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2 mb-2 text-gray-800">
      <span className="text-sky-600">{icon}</span>
      <span className="font-medium">{label}:</span>
      <span className="font-normal text-gray-700">{value}</span>
    </div>
  );
}

// -------- MAIN COMPONENT --------
const JobseekerProfiles = () => {
  const dispatch = useDispatch();
  const { allProfiles, profile, loading, error } = useSelector(
    state => state.jobSeekerProfile
  );
  const [selectedId, setSelectedId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredProfiles, setFilteredProfiles] = useState([]);
  const [docModalOpen, setDocModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchAllJobSeekers());
  }, [dispatch]);

  useEffect(() => {
    if (selectedId) {
      dispatch(fetchJobSeekerProfile(selectedId));
    }
  }, [selectedId, dispatch]);

  useEffect(() => {
    setFilteredProfiles(allProfiles);
  }, [allProfiles]);

  const handleSearch = useCallback(
    debounce(value => {
      const terms = value.toLowerCase().split(" ").filter(Boolean);
      const result = allProfiles.filter(profile => {
        const fullName = (profile.fullName || "").toLowerCase();
        const email = (profile.email || "").toLowerCase();
        const experience = profile.experience
          ? profile.experience.toString().toLowerCase()
          : "";
        const skills = Array.isArray(profile.skills)
          ? profile.skills.map(skill => skill.toLowerCase())
          : [];
        return terms.every(
          term =>
            fullName.includes(term) ||
            email.includes(term) ||
            experience.includes(term) ||
            skills.some(skill => skill.includes(term))
        );
      });
      setFilteredProfiles(result);
    }, 300),
    [allProfiles]
  );

  const onSearchChange = e => {
    const value = e.target.value;
    setSearchText(value);
    handleSearch(value);
  };

  // --- TABLE COLUMNS ---
  const columns = [
    {
      title: "#",
      key: "serial",
      render: (_, __, index) => index + 1,
      width: 60,
      align: "center"
    },
    {
      title: (
        <span>
          <User2 className="inline-block w-4 h-4 mb-0.5" /> Name
        </span>
      ),
      dataIndex: "fullName",
      key: "fullName",
      render: (name, record) => (
        <Space>
          <Avatar src={record.profilePhoto} size={32} />
          <span className="font-medium">{name}</span>
        </Space>
      ),
      ellipsis: true
    },
    {
      title: (
        <span>
          <Mail className="inline-block w-4 h-4 mb-0.5" /> Email
        </span>
      ),
      dataIndex: "email",
      key: "email",
      ellipsis: true
    },
    {
      title: (
        <span>
          <Phone className="inline-block w-4 h-4 mb-0.5" /> Phone
        </span>
      ),
      dataIndex: "phone",
      key: "phone",
      render: phone => <span>{phone || "N/A"}</span>,
      ellipsis: true
    },
    {
      title: (
        <span>
          <Briefcase className="inline-block w-4 h-4 mb-0.5" /> Experience
        </span>
      ),
      dataIndex: "experience",
      key: "experience",
      align: "center",
      render: exp => <span>{exp ? `${exp} yr` : "N/A"}</span>
    },
    {
      title: (
        <span>
          <Building2 className="inline-block w-4 h-4 mb-0.5" /> Companies
        </span>
      ),
      dataIndex: "employmentHistory",
      key: "employmentHistory",
      align: "center",
      render: employmentHistory => (
        <span>
          {employmentHistory?.length ? employmentHistory.length : "0"}
        </span>
      )
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          className="rounded-full bg-gradient-to-r from-sky-400 to-teal-400 shadow"
          onClick={() => setSelectedId(record._id)}
        >
          View
        </Button>
      ),
      align: "center",
      width: 100
    }
  ];

  const handleBack = () => {
    setSelectedId(null);
    dispatch(clearProfile());
  };

  // --- Show profile with animation ---
  const [showProfile, setShowProfile] = useState(false);
  useEffect(() => {
    setShowProfile(!!(selectedId && profile));
  }, [selectedId, profile]);

  return (
    <div className="p-3 md:p-7 max-w-7xl mx-auto min-h-[100vh] bg-gradient-to-tr from-white via-blue-50 to-teal-50">
      <h2 className="text-xl md:text-2xl font-black text-teal-700 mb-6 tracking-tight flex items-center gap-3">
        <Layers3 className="w-7 h-7 text-teal-500" />
        Job Seeker Profiles
      </h2>

      {loading && <Spin size="large" className="block my-12" />}
      {error && <p className="text-red-600">Error: {error}</p>}

      {/* Table LIST View */}
      {!loading && !selectedId && (
        <Card className="rounded-2xl shadow-lg border-0">
          <div className="flex flex-col w-full sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
            <Input
              className="w-full sm:w-80 rounded-xl border-none shadow"
              placeholder="🔍 Search name, email, experience, skills..."
              value={searchText}
              onChange={onSearchChange}
              allowClear
              size="large"
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-transparent">
            <Table
              bordered
              dataSource={filteredProfiles}
              columns={columns}
              rowKey="_id"
              pagination={{ pageSize: 8, showSizeChanger: false }}
              className="bg-transparent"
              locale={{
                emptyText: <Empty description="No Job Seekers found" />
              }}
            />
          </div>
        </Card>
      )}

      {/* PROFILE VIEW */}
      {!loading && selectedId && profile && showProfile && (
        <ProfileCard
          profile={profile}
          onBack={handleBack}
          onShowDoc={() => setDocModalOpen(true)}
          docModalOpen={docModalOpen}
          closeDocModal={() => setDocModalOpen(false)}
        />
      )}
    </div>
  );
};

export default JobseekerProfiles;
