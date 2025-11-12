import React from "react";
import { Modal, Table, Button, Avatar, Tag, Spin, Empty } from "antd";
import { EyeOutlined, UserOutlined } from "@ant-design/icons";

const ApplicantsModal = ({
  open,
  loading,
  error,
  applicants,
  onClose,
  onViewJobseeker,
}) => {
  const columns = [
    {
      title: "Name",
      dataIndex: ["jobseekerProfile", "fullName"],
      key: "name",
      render: (text, record) => (
        <span className="flex items-center gap-2">
          <Avatar src={record.jobseekerProfile?.photo} icon={<UserOutlined />} />
          {text}
        </span>
      ),
    },
    {
      title: "Email",
      dataIndex: ["jobseekerProfile", "email"],
      key: "email",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (t) => <Tag color={t === "applied" ? "blue" : t === "accepted" ? "green" : t === "rejected" ? "red" : "orange"}>{t}</Tag>
    },
    {
      title: "Applied At",
      dataIndex: "appliedAt",
      key: "appliedAt",
      render: (date) => new Date(date).toLocaleString(),
      responsive: ["md"],
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button
          icon={<EyeOutlined />}
          type="link"
          onClick={() => onViewJobseeker(record.jobseekerProfile)}
        >
          View
        </Button>
      ),
    },
  ];
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={700}
      title="Job Applicants"
    >
      {loading ? (
        <div className="flex justify-center items-center py-8">
          <Spin size="large" />
        </div>
      ) : error ? (
        <div className="text-red-500">{error}</div>
      ) : applicants.length === 0 ? (
        <Empty description="No applicants found." />
      ) : (
        <Table
          dataSource={applicants}
          columns={columns}
          rowKey="_id"
          pagination={false}
          className="rounded-xl"
        />
      )}
    </Modal>
  );
};

export default ApplicantsModal;
