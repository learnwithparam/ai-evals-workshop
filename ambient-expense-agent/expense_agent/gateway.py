"""The one door for every model call in the Python app.

Every call goes through the Langfuse AI gateway: the provider key lives in a gateway connection, and
the app holds only a gateway key. MODEL_PROVIDER picks the connection, anthropic (the default) or
openrouter. The TypeScript app has the same door in packages/model/model.ts.
"""

import os
import re
from functools import cached_property

from anthropic import AsyncAnthropic
from google.adk.models.anthropic_llm import AnthropicLlm
from google.adk.models.registry import LLMRegistry

PROVIDERS = ("anthropic", "openrouter")


def required(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise ValueError(f"{name} is not set. Copy .env.example to .env at the repo root.")
    return value


def gateway_name(model: str) -> str:
    """The gateway names a model by its connection. OpenRouter writes 5-5 as 5.5."""
    provider = os.getenv("MODEL_PROVIDER") or "anthropic"
    if provider not in PROVIDERS:
        raise ValueError(f'MODEL_PROVIDER is "{provider}". Use anthropic or openrouter.')
    if provider == "openrouter":
        model = "anthropic/" + re.sub(r"-(\d+)-(\d+)$", r"-\1.\2", model)
    return f"{provider}:{model}"


class GatewayClaude(AnthropicLlm):
    """ADK's Claude, sent through the gateway."""

    @classmethod
    def supported_models(cls) -> list[str]:
        # The name test_config.json uses for the judge: gateway:<model>.
        return [r"gateway:.*"]

    def _resolve_model_name(self, model: str | None) -> str:
        return gateway_name(super()._resolve_model_name(model).removeprefix("gateway:"))

    @cached_property
    def _anthropic_client(self) -> AsyncAnthropic:
        return AsyncAnthropic(
            base_url=f"{required('LANGFUSE_GATEWAY_URL')}/anthropic",
            auth_token=required("GATEWAY_KEY"),
        )


# ADK finds a model by its name. This also sends the eval judge named in test_config.json here.
LLMRegistry.register(GatewayClaude)
