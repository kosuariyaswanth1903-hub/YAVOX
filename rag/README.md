# YAVOX Retrieval-Augmented Generation (RAG)

This folder documents the planned RAG integration. No AWS resource is created or connected by this repository.

## Intended flow

1. A user uploads a document through an authenticated backend endpoint.
2. The backend validates file type and size, extracts text and records metadata.
3. Documents are stored in private object storage.
4. An ingestion pipeline chunks text and indexes it in an Amazon Bedrock Knowledge Base (or another approved retrieval service).
5. A user asks a question in the YAVOX workspace.
6. The backend retrieves relevant passages and sends the context to an approved foundation model.
7. The response includes source references so the user can inspect the material.

## Before implementation

- Create and configure the AWS account resources and IAM permissions.
- Select a supported embedding model and foundation model in the intended AWS region.
- Create a Bedrock Knowledge Base and its data source.
- Configure secure backend credentials (prefer an IAM role; never place AWS keys in browser JavaScript).
- Implement upload validation, access control, deletion, ingestion status, retrieval, citations, quotas and logging.
- Test answers against source documents and show when the knowledge base has insufficient evidence.

## Security

Do not commit `.env` files, API keys, AWS access keys, user documents or private source material. Keep all model and retrieval calls on the server.
