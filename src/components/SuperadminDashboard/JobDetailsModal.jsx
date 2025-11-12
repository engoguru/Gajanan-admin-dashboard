import React from "react";
import { Modal, Typography, Tag } from "antd";

const { Title, Paragraph } = Typography;

const JobDetailsModal = ({ open, job, onClose }) => (
  <Modal open={open} onCancel={onClose} footer={null} width={600} title="Job Details">
    {job ? (
      <>
        <Title level={4} className="mb-2">{job.title}</Title>
        <Paragraph><strong>Description:</strong> {job.description}</Paragraph>
        <Paragraph><strong>Type:</strong> {job.jobType}</Paragraph>
        <Paragraph><strong>Location:</strong> {job.location}</Paragraph>
        <Paragraph><strong>Salary:</strong> ₹{job.salary}</Paragraph>
        <Paragraph><strong>Deadline:</strong> {job.deadline ? new Date(job.deadline).toLocaleDateString() : "N/A"}</Paragraph>
        <Paragraph><strong>Education:</strong> {job.education}</Paragraph>
        <Paragraph><strong>Skills Required:</strong></Paragraph>
        <div className="flex flex-wrap gap-2">
          {job.skillsRequired?.map((skill, idx) => (
            <Tag key={idx} color="green">{skill}</Tag>
          ))}
        </div>
        <Paragraph><strong>Openings:</strong> {job.openings}</Paragraph>
        <Paragraph><strong>Status:</strong> <Tag color={job.isActive ? "green" : "red"}>{job.isActive ? "Active" : "Inactive"}</Tag></Paragraph>
      </>
    ) : null}
  </Modal>
);

export default JobDetailsModal;
