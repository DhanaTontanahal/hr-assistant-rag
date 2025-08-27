import { useState } from "react";
import styled from "styled-components";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { API_BASE } from "../../lib/constants";

const H3 = styled.h3` margin: 0 0 14px; font-size: 18px; `;
const Tip = styled.p` margin-top: 10px; color: ${({ theme }) => theme.colors.subtext}; font-size: 14px; `;

const FormRow = styled.form`
  display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  @media (max-width: 640px) { flex-direction: column; align-items: stretch; }
`;

const FileInputWrap = styled.label`
  display: inline-flex; align-items: center; gap: 10px;
  padding: 10px 12px; background: ${({ theme }) => theme.colors.muted};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md}; cursor: pointer; user-select: none;
  input { display: none; }
`;

export default function IngestForm({ onIngested }) {
  const [files, setFiles] = useState([]);

  const onUpload = async (e) => {
    e.preventDefault();
    if (!files.length) return;
    const fd = new FormData();
    [...files].forEach((f) => fd.append("files", f));
    const res = await fetch(`${API_BASE}/ingest`, { method: "POST", body: fd });
    const json = await res.json();
    onIngested?.(json);
    alert(`Ingested: ${json.files_ingested} file(s), chunks: ${json.chunks_added}`);
  };

  return (
    <Card>
      <H3>1) Ingest PDFs</H3>
      <FormRow onSubmit={onUpload}>
        <FileInputWrap>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M4 17v-7a4 4 0 0 1 8 0v7a2 2 0 1 1-4 0v-6"
              stroke="#1d3557" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>Choose PDF files</span>
          <input multiple type="file" accept="application/pdf" onChange={(e)=>setFiles(e.target.files)} />
        </FileInputWrap>
        <Button type="submit">Upload & Index</Button>
      </FormRow>
      <Tip>
        Tip: Start with the sample:&nbsp;
        <a href="/AcmeSoft_HR_Policies_Sample.pdf" target="_blank" rel="noreferrer">AcmeSoft HR Policies</a>
      </Tip>
    </Card>
  );
}
