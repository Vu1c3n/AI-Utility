<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# Prompts and memory

Testing prompts and giving AI a memory. 6 tools. [What the license labels mean](../README.md#what-the-license-labels-mean)


## Test and shrink prompts

- **[promptfoo](https://github.com/promptfoo/promptfoo)** by promptfoo<br>Runs a prompt against test cases.<br>Good for: checking a rewrite of a game or character prompt did not break old rules.<br>**Open** (MIT)

- **[tiktoken](https://github.com/openai/tiktoken)** by openai<br>Counts tokens for OpenAI models.<br>Good for: rough size estimate for other models.<br>**Open** (MIT)

- **[LLMLingua](https://github.com/microsoft/LLMLingua)** by microsoft<br>Compresses long prompts.<br>Good for: lower cost. Retest after, meaning can shift.<br>**Open** (MIT)

- **[SkillEvaluator](https://github.com/NVIDIA/SkillEvaluator)** by NVIDIA<br>Checks skills for quality, overlap and safety, then compares results with and without one.<br>Good for: cleaning up a skill folder. Basic check is free, full test uses a paid model.<br>**Open** (Apache)


## Long-term memory and chat games

- **[mem0](https://github.com/mem0ai/mem0)** by mem0ai<br>Memory layer for AI apps.<br>Good for: facts that persist between chats.<br>**Open** (Apache)

- **[SillyTavern](https://github.com/SillyTavern/SillyTavern)** by SillyTavern<br>Chat front end with character cards and lorebooks.<br>Good for: story RPGs and prompt experiments.<br>**Share-alike** (AGPL)
